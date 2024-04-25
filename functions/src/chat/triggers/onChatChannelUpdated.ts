import { COLLECTIONS } from "../../shared/enums";
import { runTriggerMiddlewares } from "../../util";
import { ChatChannel } from "../../shared/interfaces";
import { inboxItemDb } from "../../users/db/inbox";
import { getInboxCounter } from "../../users/business/getInboxCounter";
import { userDb } from "../../users/db";
import {
  Change,
  QueryDocumentSnapshot,
  onDocumentUpdated,
} from "firebase-functions/v2/firestore";
import { chatChannelUserStatusDb } from "../db/chatChannelUserStatus";

export const onChatChannelUpdated = onDocumentUpdated(
  {
    document: `/${COLLECTIONS.ChatChannel}/{channelId}`,
    memory: "1GiB",
  },
  (event) =>
    runTriggerMiddlewares(async () => {
      if (!event.data) return;
      await updateDependentUpdatedAts(event.params.channelId, event.data);
    })
);

async function updateDependentUpdatedAts(
  chatChannelId: string,
  update: Change<QueryDocumentSnapshot>
) {
  const channel = update.after.data() as ChatChannel | undefined;
  const prevChannel = update.before.data() as ChatChannel | undefined;
  if (!channel || !prevChannel) return;
  if (channel.updatedAt.isEqual(prevChannel.updatedAt)) return;

  await Promise.all(
    channel.participants.map(async (participant) => {
      const chatChannelUserUnique = await chatChannelUserStatusDb.get(
        chatChannelId,
        participant,
        false
      );
      const unread =
        channel.messageCount > 0 &&
        (!chatChannelUserUnique ||
          chatChannelUserUnique.notSeenCount > 0 ||
          !chatChannelUserUnique.seen);

      await inboxItemDb.update({
        itemId: chatChannelId,
        userId: participant,
        unread,
        itemUpdatedAt: channel.updatedAt,
      });

      await userDb.update(participant, {
        inboxCounter: await getInboxCounter(participant),
      });
    })
  );
}
