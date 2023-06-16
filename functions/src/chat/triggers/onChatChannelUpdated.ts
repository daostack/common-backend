import * as functions from "firebase-functions";
import { RUNTIME_OPTIONS } from "../../shared/configs";
import { COLLECTIONS } from "../../shared/enums";
import { runTriggerMiddlewares } from "../../util";
import { ChatChannel } from "../../shared/interfaces";
import { inboxItemDb } from "../../users/db/inbox";

export const onChatChannelUpdated = functions
  .runWith({ ...RUNTIME_OPTIONS })
  .firestore.document(`/${COLLECTIONS.ChatChannel}/{channelId}`)
  .onUpdate(async (update, context) =>
    runTriggerMiddlewares(async () => {
      await updateDependentUpdatedAts(context.params.channelId, update);
    })
  );

async function updateDependentUpdatedAts(
  chatChannelId: string,
  update: functions.Change<functions.firestore.QueryDocumentSnapshot>
) {
  const channel = update.after.data() as ChatChannel;
  const prevChannel = update.before.data() as ChatChannel;
  if (channel.updatedAt === prevChannel.updatedAt) return;

  await Promise.all(
    channel.participants.map(async (participant) => {
      inboxItemDb.update({
        itemId: chatChannelId,
        userId: participant,
        updatedAt: channel.updatedAt,
      });
    })
  );
}
