import { DocumentSnapshot } from "firebase-admin/firestore";
import { COLLECTIONS, SUBCOLLECTIONS } from "../../shared/enums";
import { CommonFeedObjectUserUnique } from "../../shared/interfaces";
import { feedItemFollowsDb } from "../../users/db/feedItemFollows";
import { inboxItemDb } from "../../users/db/inbox";

import { NotFoundError, runTriggerMiddlewares } from "../../util";
import { Change, onDocumentWritten } from "firebase-functions/v2/firestore";

export const onCommonFeedUserStatusWritten = onDocumentWritten(
  {
    document: `/${COLLECTIONS.Commons}/{commonId}/${SUBCOLLECTIONS.CommonFeedObjectUserUnique}/{user}`,
  },
  (event) =>
    runTriggerMiddlewares(async () => {
      if (!event.data) return;
      await updateInbox({
        update: event.data,
      });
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
