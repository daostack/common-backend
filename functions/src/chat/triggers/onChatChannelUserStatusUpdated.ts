import { COLLECTIONS, SUBCOLLECTIONS } from "../../shared/enums";
import { runTriggerMiddlewares } from "../../util";
import { ChatChannelUserStatus } from "../../shared/interfaces";
import { inboxItemDb } from "../../users/db/inbox";
import {
  Change,
  QueryDocumentSnapshot,
  onDocumentUpdated,
} from "firebase-functions/v2/firestore";
import { chatChannelDb } from "../db/chatChannel";

export const onChatChannelUserStatusUpdated = onDocumentUpdated(
  {
    document: `/${COLLECTIONS.ChatChannel}/{channelId}/${SUBCOLLECTIONS.ChatChannelUserUnique}/{participant}`,
  },
  (event) =>
    runTriggerMiddlewares(async () => {
      if (!event.data) return;
      await updateInbox({
        channelId: event.params.channelId,
        update: event.data,
      });
    })
);

async function updateInbox(params: {
  channelId: string;
  update: Change<QueryDocumentSnapshot>;
}) {
  const { channelId, update } = params;
  const prevUserStatus = update.before.data() as ChatChannelUserStatus;
  const userStatus = update.after.data() as ChatChannelUserStatus;

  const channel = await chatChannelDb.get(channelId, true);

  const prevUnnread =
    !prevUserStatus || prevUserStatus.notSeenCount > 0 || !prevUserStatus.seen;
  const unread = !userStatus || userStatus.notSeenCount > 0 || !userStatus.seen;

  if (prevUnnread === unread) return;

  await inboxItemDb.update({
    itemId: channelId,
    userId: userStatus.userId,
    unread: channel.messageCount > 0 && unread,
  });
}
