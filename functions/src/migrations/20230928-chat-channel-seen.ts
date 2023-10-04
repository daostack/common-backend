import { db } from "../settings";
import { COLLECTIONS } from "../shared/enums";
import { ChatChannelsUserStatusSubcollection } from "../chat/db/chatChannelUserStatus/chatChannelsUserStatusSubcollection";

const migration = async () => {
  const chatDocs = (await db.collection(COLLECTIONS.ChatChannel).get()).docs;

  await Promise.all(
    chatDocs.map(async (chatDoc) => {
      const chatUserStatusDocs = (
        await ChatChannelsUserStatusSubcollection(chatDoc.id).get()
      ).docs;
      await Promise.all(
        chatUserStatusDocs.map(async (chatUserStatusDoc) => {
          const chatUserStatus = chatUserStatusDoc.data();
          await chatUserStatusDoc.ref.update({
            seen: !!chatUserStatus.seenOnce,
          });
        })
      );
    })
  );
};

(async () => await migration())();
