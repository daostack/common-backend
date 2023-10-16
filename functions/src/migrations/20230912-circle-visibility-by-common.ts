import { db } from "../settings";
import { COLLECTIONS } from "../shared/enums";

const migration = async () => {
  const proposalDocs = (await db.collection(COLLECTIONS.Proposals).get()).docs;
  const discussionDocs = (await db.collection(COLLECTIONS.Discussion).get())
    .docs;

  await Promise.all(
    discussionDocs.map(async (doc) => {
      const discussion = doc.data();
      await doc.ref.update({
        circleVisibilityByCommon: {
          [discussion.commonId]: discussion.circleVisibility,
        },
      });
    })
  );

  await Promise.all(
    proposalDocs.map(async (doc) => {
      const proposal = doc.data();
      if (proposal.data.args.circleVisibility && proposal.data.args.commonId) {
        await doc.ref.update({
          "data.args.circleVisibilityByCommon": {
            [proposal.data.args.commonId]: proposal.data.args.circleVisibility,
          },
        });
      }
    })
  );
};

(async () => await migration())();
