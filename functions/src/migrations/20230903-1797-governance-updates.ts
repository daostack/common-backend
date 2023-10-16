import { db } from "../settings";
import { COLLECTIONS } from "../shared/enums";

const migration = async () => {
  const governanceDocs = (await db.collection(COLLECTIONS.Governance).get())
    .docs;

  await Promise.all(
    governanceDocs.map(async (governanceDoc) => {
      await governanceDoc.ref.update({
        autoFollow: false,
      });
    })
  );

  const commons = (await db.collection(COLLECTIONS.Commons).get()).docs;
  await Promise.all(
    commons.map(async (common) => {
      const members = (await common.ref.collection("members").get()).docs;
      await Promise.all(
        members.map(async (member) => {
          if (member.data().isFollowing) return;
          await member.ref.update({
            isFollowing: false,
          });
        })
      );
    })
  );
};

(async () => await migration())();
