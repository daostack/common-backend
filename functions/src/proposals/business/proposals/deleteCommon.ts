import { v4 } from "uuid";
import { db } from "../../../settings";
import {
  EVENT_TYPES,
  PROPOSALS,
  PROPOSAL_STATE,
  COMMON_REGISTERED,
  COMMON_STATE,
  SUBCOLLECTIONS,
} from "../../../shared/enums";
import {
  DbOperationType,
  createEvent,
  deleteOperation,
  genericWhere,
  whereOperation,
} from "../../../util/db";
import { proposalsDb } from "../../db/proposals";
import { ProposalsCollection } from "../../db/proposals/ProposalsCollection";
import {
  DeleteCommon,
  FeedItemFollow,
  InboxItem,
} from "../../../shared/interfaces";
import { commonsDb } from "../../../commons/db/common";
import { CommonError } from "../../../util/errors";
import { governanceDb } from "../../../governance/db";
import { circleIndexGuard } from "../../../util";
import { feedItemFollowsDb } from "../../../users/db/feedItemFollows";
import { QueryDocumentSnapshot } from "firebase-admin/firestore";
import { CommonFeedObjectUserUniqueSubcollection } from "../../../commons/db/CommonFeedObjectUserUnique/CommonFeedObjectUserUniqueSubcollection";
import { inboxItemDb } from "../../../users/db/inbox";

export const deleteCommon = async (proposalId: string) => {
  logger.notice("trying to delete common", { proposalId });

  try {
    await db.runTransaction(async (transaction) => {
      const dbConfig = {
        type: DbOperationType.Transaction,
        transaction,
      } as const;
      const proposal = (await proposalsDb.get(
        proposalId,
        true,
        dbConfig
      )) as DeleteCommon;

      const common = await commonsDb.get(
        proposal.data.args.commonId,
        true,
        dbConfig
      );

      const feedItemFollows = (
        await whereOperation(
          dbConfig,
          db
            .collectionGroup(SUBCOLLECTIONS.FeedItemFollows)
            .where("commonId", "==", proposal.data.args.commonId)
        )
      ).docs as QueryDocumentSnapshot<FeedItemFollow>[];

      const feedObjectUserUnique = (
        await whereOperation(
          dbConfig,
          CommonFeedObjectUserUniqueSubcollection(proposal.data.args.commonId)
        )
      ).docs;

      const feedItemFollowIds = feedItemFollows.map((follow) => follow.id);
      const inboxItems: QueryDocumentSnapshot<InboxItem>[] = [];

      for (let i = 0; i < feedItemFollowIds.length; i += 30) {
        const chunk = feedItemFollowIds.slice(i, i + 30);
        const inboxItemsChunk = (
          await db
            .collectionGroup(SUBCOLLECTIONS.Inbox)
            .where("itemId", "in", chunk)
            .get()
        ).docs as QueryDocumentSnapshot<InboxItem>[];
        inboxItems.push(...inboxItemsChunk);
      }

      if (common.balance.amount > 1)
        throw new CommonError("Cannot delete common with positive balance", {
          proposalId,
          balance: common.balance,
        });

      const activeProposals = await genericWhere(
        ProposalsCollection,
        {
          data: { args: { commonId: proposal.data.args.commonId } },
          state: [PROPOSAL_STATE.DISCUSSION, PROPOSAL_STATE.VOTING],
        },
        { transaction }
      );

      const activeProposalsWithOutDeleteCommon = activeProposals.filter(
        (proposal) => proposal.type !== PROPOSALS.DELETE_COMMON
      );

      if (activeProposalsWithOutDeleteCommon.length)
        throw new CommonError("Cannot delete common with active proposals", {
          proposalId,
          activeProposals,
        });

      if (common.directParent) {
        const parentGovernance = await governanceDb.get(
          { commonId: common.directParent.commonId },
          true,
          dbConfig
        );
        let parentCircleIndex: string | undefined;
        for (const [index, circle] of Object.entries(
          parentGovernance.circles
        )) {
          if (circle.id === common.directParent.circleId) {
            parentCircleIndex = index;
            break;
          }
        }

        const parentCircle = parentCircleIndex
          ? parentGovernance.circles[circleIndexGuard(parentCircleIndex)]
          : undefined;
        if (parentCircleIndex && parentCircle) {
          await governanceDb.update(
            parentGovernance.id,
            {
              [`circles.${parentCircleIndex}.name`]: `${
                parentCircle.name
              } | (Deleted ${v4()})`,
            },
            dbConfig
          );
        }
      }

      await Promise.all([
        ...feedItemFollows.map((doc) =>
          feedItemFollowsDb.deleteByDocument(doc, dbConfig)
        ),
        ...inboxItems.map((doc) => inboxItemDb.deleteByDocument(doc, dbConfig)),
        ...feedObjectUserUnique.map((doc) =>
          deleteOperation(dbConfig, doc.ref)
        ),
      ]);

      await commonsDb.update(
        {
          register: COMMON_REGISTERED.NA,
          state: COMMON_STATE.INACTIVE,
        },
        common.id,
        true,
        dbConfig
      );

      await createEvent(
        {
          userId: proposal.data.args.proposerId,
          objectId: proposal.data.args.commonId,
          type: EVENT_TYPES.COMMON_DEACTIVATED,
        },
        dbConfig
      );

      await proposalsDb.update(
        proposal.id,
        {
          state: PROPOSAL_STATE.COMPLETED,
        },
        dbConfig
      );

      await createEvent(
        {
          type: EVENT_TYPES.DELETE_COMMON_PROPOSAL_COMPLETED,
          objectId: proposal.id,
          userId: proposal.data.args.proposerId,
        },
        dbConfig
      );
    });
  } catch (e) {
    logger.notice("Failed to delete common", { proposalId, error: e });
    await proposalsDb.update(proposalId, { state: PROPOSAL_STATE.FAILED });
  }
};
