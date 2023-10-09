import { db } from "../settings";
import { COLLECTIONS } from "../shared/enums";

const migration = async () => {
  const discussionDocs = (await db.collection(COLLECTIONS.Discussion).get())
    .docs;

  await Promise.all(
    discussionDocs.map(async (doc) => {
      await doc.ref.update({
        linkedCommonsIds: [],
      });
    })
  );
};

(async () => await migration())();
