import { db } from "../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../shared/enums";
import { ChatChannelsUserStatusSubcollection } from "../chat/db/chatChannelUserStatus/chatChannelsUserStatusSubcollection";
import { CommonFeedObjectUserUnique } from "../shared/interfaces";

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
          if (chatUserStatus.seenOnce == undefined) {
            console.log("Updating seen");
            await chatUserStatusDoc.ref.update({
              seenOnce: !!chatUserStatus.seenOnce,
            });
          }
        })
      );
    })
  );

  const commonDocs = (await db.collection(COLLECTIONS.Commons).get()).docs;
  await Promise.all(
    commonDocs.map(async (commonDoc) => {
      const commonUserStatusDocs = (
        await db
          .collection(COLLECTIONS.Commons)
          .doc(commonDoc.id)
          .collection(SUBCOLLECTIONS.CommonFeedObjectUserUnique)
          .get()
      ).docs;
      await Promise.all(
        commonUserStatusDocs.map(async (commonUserStatusDoc) => {
          const commonUserStatus =
            commonUserStatusDoc.data() as CommonFeedObjectUserUnique;
          if (commonUserStatus.seenOnce == undefined) {
            console.log("Updating seen");
            await commonUserStatusDoc.ref.update({
              seenOnce: !!commonUserStatus.seenOnce,
            });
          }
        })
      );
    })
  );
};

(async () => await migration())();
