import { FieldValue } from "firebase-admin/firestore";
import { db } from "../settings";
import { COLLECTIONS } from "../shared/enums";
import { Discussion } from "../shared/interfaces";

const migration = async () => {
  const discussionDocs = await db.collection(COLLECTIONS.Discussion).get();

  await Promise.all(
    discussionDocs.docs.map(async (discussionDoc) => {
      const discussion = discussionDoc.data() as Discussion;
      if ("notion" in discussion) {
        console.log(discussion.id);
        await discussionDoc.ref.update({
          notionByCommon: {
            ...discussion.notionByCommon,
            [discussion.commonId]: discussion.notion as any,
          },
          notion: FieldValue.delete(),
        });
      }
    })
  );
};

(async () => await migration())();
