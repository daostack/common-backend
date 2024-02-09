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
  DbOperationConfig,
  DbOperationType,
  createEvent,
  deleteOperation,
  genericWhereQuery,
  runManagerTransaction,
  runManagerTransactionBatch,
  whereOperation,
} from "../../../util/db";
import { ProposalsCollection } from "../../db/proposals/ProposalsCollection";
import { FeedItemFollow, InboxItem } from "../../../shared/interfaces";
import { commonsDb } from "../../../commons/db/common";
import { CommonError } from "../../../util/errors";
import { governanceDb } from "../../../governance/db";
import { circleIndexGuard } from "../../../util";
import { feedItemFollowsDb } from "../../../users/db/feedItemFollows";
import { QueryDocumentSnapshot } from "firebase-admin/firestore";
import { CommonFeedObjectUserUniqueSubcollection } from "../../../commons/db/CommonFeedObjectUserUnique/CommonFeedObjectUserUniqueSubcollection";
import { inboxItemDb } from "../../../users/db/inbox";
import { CommonFeedSubcollection } from "../../../commons/db/commonFeed/CommonFeedSubcollection";
import { commonFeedDb } from "../../../commons/db/commonFeed";

export const deleteCommon = async ({
  commonId,
  userId,
}: {
  commonId: string;
  userId: string;
}) => {
  logger.notice("trying to delete common", { commonId });

  /**
   * Step 1: Deactivate common
   * Validate:
   * - Check if common has positive balance
   * - Check if common has active proposals
   * Then deactivate common and update parent circle name
   */
  await runManagerTransaction(async (manager) => {
    const dbConfig: DbOperationConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    };

    const common = await commonsDb.get(commonId, true, dbConfig);

    if (common.balance.amount > 1)
      throw new CommonError("Cannot delete common with positive balance", {
        commonId,
        balance: common.balance,
      });

    const activeProposals = (
      await whereOperation(
        dbConfig,
        genericWhereQuery(ProposalsCollection, {
          data: { args: { commonId } },
          state: [PROPOSAL_STATE.DISCUSSION, PROPOSAL_STATE.VOTING],
        })
      )
    ).docs.map((doc) => doc.data());

    const activeProposalsWithOutDeleteCommon = activeProposals.filter(
      (proposal) => proposal.type !== PROPOSALS.DELETE_COMMON
    );

    if (activeProposalsWithOutDeleteCommon.length)
      throw new CommonError("Cannot delete common with active proposals", {
        commonId,
        activeProposals,
      });

    if (common.directParent) {
      const parentGovernance = await governanceDb.get(
        { commonId: common.directParent.commonId },
        true,
        dbConfig
      );
      let parentCircleIndex: string | undefined;
      for (const [index, circle] of Object.entries(parentGovernance.circles)) {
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

    await commonsDb.update(
      {
        register: COMMON_REGISTERED.NA,
        state: COMMON_STATE.INACTIVE,
      },
      commonId,
      true,
      dbConfig
    );

    await createEvent(
      {
        userId,
        objectId: commonId,
        type: EVENT_TYPES.COMMON_DEACTIVATED,
      },
      dbConfig
    );
  });

  /**
   * Step 2: Clean up feed items, inbox items, follows, user statuses...
   */
  await runManagerTransactionBatch(async (manager) => {
    const dbConfig: DbOperationConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    };

    const feedItemFollows = (
      await whereOperation(
        dbConfig,
        db
          .collectionGroup(SUBCOLLECTIONS.FeedItemFollows)
          .where("commonId", "==", commonId)
      )
    ).docs as QueryDocumentSnapshot<FeedItemFollow>[];

    const feedObjectUserUnique = (
      await whereOperation(
        dbConfig,
        CommonFeedObjectUserUniqueSubcollection(commonId)
      )
    ).docs;

    const feedObjects = (
      await whereOperation(dbConfig, CommonFeedSubcollection(commonId))
    ).docs;

    const feedItemFollowIds = feedItemFollows.map((follow) => follow.id);
    const inboxItems: QueryDocumentSnapshot<InboxItem>[] = [];

    for (let i = 0; i < feedItemFollowIds.length; i += 30) {
      const chunk = feedItemFollowIds.slice(i, i + 30);
      if (chunk.length === 0) continue;
      const inboxItemsChunk = (
        await db
          .collectionGroup(SUBCOLLECTIONS.Inbox)
          .where("itemId", "in", chunk)
          .get()
      ).docs as QueryDocumentSnapshot<InboxItem>[];
      inboxItems.push(...inboxItemsChunk);
    }

    await Promise.all([
      ...feedItemFollows.map((doc) =>
        feedItemFollowsDb.deleteByDocument(doc, dbConfig)
      ),
      ...inboxItems.map((doc) => inboxItemDb.deleteByDocument(doc, dbConfig)),
      ...feedObjectUserUnique.map((doc) => deleteOperation(dbConfig, doc.ref)),
    ]);

    await Promise.all(
      feedObjects.map(async (doc) => {
        await commonFeedDb.deleteDocument(
          CommonFeedSubcollection(commonId).doc(doc.id),
          dbConfig
        );
        await createEvent({
          type: EVENT_TYPES.COMMON_FEED_ITEM_DELETED,
          objectIds: [commonId, doc.id],
          data: {
            sourceAction: "delete",
          },
        });
      })
    );
  });
};
