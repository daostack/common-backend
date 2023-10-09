import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { db } from "../settings";
import { COLLECTIONS } from "../shared/enums";

const migration = async () => {
  const proposalDocs = (await db.collection(COLLECTIONS.Proposals).get()).docs;

  await Promise.all(
    proposalDocs.map(async (proposalDoc) => {
      if (proposalDoc.data().deleted) {
        await proposalDoc.ref.update({
          isDeleted: true,
          deleted: FieldValue.delete(),
          deletedAt: Timestamp.now(),
        });
      } else {
        await proposalDoc.ref.update({
          isDeleted: false,
        });
      }
    })
  );
};

(async () => await migration())();
