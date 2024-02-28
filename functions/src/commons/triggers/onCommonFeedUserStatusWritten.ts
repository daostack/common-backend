import { DocumentSnapshot } from "firebase-admin/firestore";
import { COLLECTIONS, SUBCOLLECTIONS } from "../../shared/enums";
import { CommonFeedObjectUserUnique } from "../../shared/interfaces";
import { feedItemFollowsDb } from "../../users/db/feedItemFollows";
import { inboxItemDb } from "../../users/db/inbox";

import {
  DbOperationConfig,
  DbOperationType,
  NotFoundError,
  runManagerTransactionBatch,
  runTriggerMiddlewares,
} from "../../util";
import { Change, onDocumentWritten } from "firebase-functions/v2/firestore";
import { recalculateUserCommonCounts } from "../business/recalculateUserCommonCounts";
import { commonsDb } from "../db/common";

export const onCommonFeedUserStatusWritten = onDocumentWritten(
  {
    document: `/${COLLECTIONS.Commons}/{commonId}/${SUBCOLLECTIONS.CommonFeedObjectUserUnique}/{user}`,
    memory: "512MiB",
  },
  (event) =>
    runTriggerMiddlewares(async () => {
      if (!event.data) return;
      await Promise.all([
        updateInbox({
          update: event.data,
        }),
        updateStreamCounts({
          update: event.data,
        }),
      ]);
    })
);

async function updateInbox(params: { update: Change<DocumentSnapshot> }) {
  const { update } = params;
  const prevUserStatus = update.before.data() as CommonFeedObjectUserUnique;
  const userStatus = update.after.data() as CommonFeedObjectUserUnique;

  const prevUnnread =
    !prevUserStatus || prevUserStatus.count > 0 || !prevUserStatus.seen;
  const unread = !userStatus || userStatus.count > 0 || !userStatus.seen;

  if (prevUnnread === unread) return;

  const feedItemFollow = await feedItemFollowsDb.get(
    userStatus.feedObjectId,
    userStatus.userId,
    false
  );

  if (!feedItemFollow) {
    return;
  }

  try {
    await inboxItemDb.update({
      itemId: feedItemFollow.id,
      userId: userStatus.userId,
      unread,
    });
  } catch (error) {
    if (!(error instanceof NotFoundError)) {
      throw error;
    }
  }
}

async function updateStreamCounts(params: {
  update: Change<DocumentSnapshot>;
}) {
  const { update } = params;
  const prevUserStatus = update.before.data() as CommonFeedObjectUserUnique;
  const userStatus = update.after.data() as CommonFeedObjectUserUnique;

  const didStatusChangeAffectingCounts =
    !prevUserStatus ||
    prevUserStatus.count !== userStatus.count ||
    prevUserStatus.seen !== userStatus.seen ||
    prevUserStatus.seenOnce !== userStatus.seenOnce ||
    prevUserStatus.lastSeenAt !== userStatus.lastSeenAt;

  if (!didStatusChangeAffectingCounts) return;

  const common = await commonsDb.get(userStatus.commonId, true);
  await runManagerTransactionBatch(async (manager) => {
    const dbConfig: DbOperationConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    };
    await recalculateUserCommonCounts(
      {
        common,
        userId: userStatus.userId,
      },
      dbConfig
    );
  });
}
