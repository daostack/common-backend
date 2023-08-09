import { db } from "../settings";
import { COLLECTIONS, DISCUSSION_PREDEFINED_TYPES } from "../shared/enums";

const migration = async () => {
  const discussionDocs = (
    await db
      .collection(COLLECTIONS.Discussion)
      .where("predefinedType", "==", DISCUSSION_PREDEFINED_TYPES.HOME)
      .get()
  ).docs;

  await Promise.all(
    discussionDocs.map(async (discussionDoc) => {
      await discussionDoc.ref.update({
        title: "Home",
      });
    })
  );
};

(async () => await migration())();
