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
  createEventTransactional,
  genericWhere,
} from "../../../util/db";
import { proposalsDb } from "../../db/proposals";
import { ProposalsCollection } from "../../db/proposals/ProposalsCollection";
import { DeleteCommon } from "../../../shared/interfaces";
import { commonsDb } from "../../../commons/db/common";
import { CommonError } from "../../../util/errors";
import { governanceDb } from "../../../governance/db";
import { circleIndexGuard } from "../../../util";

export const deleteCommon = async (proposalId: string) => {
  logger.notice("trying to delete common", { proposalId });

  try {
    await db.runTransaction(async (transaction) => {
      const proposal = (await proposalsDb.transactional.get(
        transaction,
        proposalId,
        true
      )) as DeleteCommon;

      const dbConfig = {
        type: DbOperationType.Transaction,
        transaction,
      } as const;

      const common = await commonsDb.transactional.get(
        { transaction, commonId: proposal.data.args.commonId },
        true
      );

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

      const feedItemFollows = (
        await db
          .collectionGroup(SUBCOLLECTIONS.FeedItemFollows)
          .where("commonId", "==", proposal.data.args.commonId)
          .get()
      ).docs.map((doc) => doc.ref);

      const feedObjectUserUnique = (
        await db
          .collectionGroup(SUBCOLLECTIONS.FeedItemFollows)
          .where("commonId", "==", proposal.data.args.commonId)
          .get()
      ).docs.map((doc) => doc.ref);

      const inboxItems = (
        await db
          .collectionGroup(SUBCOLLECTIONS.Inbox)
          .where(
            "itemId",
            "in",
            feedObjectUserUnique.map((u) => u.id)
          )
          .get()
      ).docs.map((doc) => doc.ref);

      await Promise.all([
        ...feedItemFollows.map(async (ref) => {
          const feedItemFollowsIndexes = (
            await db
              .collectionGroup(SUBCOLLECTIONS.FeedItemFollowsIndex)
              .where("id", "==", ref.id)
              .get()
          ).docs;

          await Promise.all(
            feedItemFollowsIndexes.map((doc) => doc.ref.delete())
          );

          ref.delete();
        }),
        ...inboxItems.map(async (ref) => {
          const inboxIndex = (
            await db
              .collectionGroup(SUBCOLLECTIONS.InboxIndex)
              .where("id", "==", ref.id)
              .get()
          ).docs;

          await Promise.all(inboxIndex.map((doc) => doc.ref.delete()));
          ref.delete();
        }),
        ...feedObjectUserUnique.map((ref) => ref.delete()),
      ]);

      await commonsDb.transactional.update(
        transaction,
        {
          register: COMMON_REGISTERED.NA,
          state: COMMON_STATE.INACTIVE,
        },
        common.id,
        true
      );

      await createEventTransactional(
        {
          userId: proposal.data.args.proposerId,
          objectId: proposal.data.args.commonId,
          type: EVENT_TYPES.COMMON_DEACTIVATED,
        },
        transaction
      );

      await proposalsDb.transactional.update(transaction, proposal.id, {
        state: PROPOSAL_STATE.COMPLETED,
      });

      await createEventTransactional(
        {
          type: EVENT_TYPES.DELETE_COMMON_PROPOSAL_COMPLETED,
          objectId: proposal.id,
          userId: proposal.data.args.proposerId,
        },
        transaction
      );
    });
  } catch (e) {
    logger.notice("Failed to delete common", { proposalId, error: e });
    await proposalsDb.update(proposalId, { state: PROPOSAL_STATE.FAILED });
  }
};
