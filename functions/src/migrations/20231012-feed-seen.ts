import { db } from "../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../shared/enums";
import { CommonFeedObjectUserUnique } from "../shared/interfaces";

const migration = async () => {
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
          if (commonUserStatus.seen == undefined) {
            await commonUserStatusDoc.ref.update({
              seen: !!commonUserStatus.seenOnce,
            });
          }
        })
      );
    })
  );
};

(async () => await migration())();
