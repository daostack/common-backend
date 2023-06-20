import { db } from "../settings";
import { COLLECTIONS, SUBCOLLECTIONS, PROPOSALS } from "../shared/enums";
import { FeedObjectTypes, Proposal, Discussion } from "../shared/interfaces";

/**
 * Adds a nullable vote for members who didn't case a vote to finalized proposals
 */
const migration = async () => {
  const addGeneralDiscussionToCommons = async () => {
    const batches: FirebaseFirestore.WriteBatch[] = [];

    const proposals = (
      await db
        .collection(COLLECTIONS.Proposals)
        .where("type", "==", PROPOSALS.MEMBER_ADMITTANCE)
        .get()
    ).docs.map((doc) => doc.data() as Proposal);

    await Promise.all(
      proposals.map(async (proposal) => {
        const batch = db.batch();
        if (!proposal.discussionId) return;
        const discussion = (
          await db
            .collection(COLLECTIONS.Discussion)
            .where("id", "==", proposal.discussionId)
            .get()
        )?.docs[0]?.data() as Discussion;
        if (!discussion) return;

        await db
          .collection(COLLECTIONS.Commons)
          .doc(discussion.commonId)
          .collection(SUBCOLLECTIONS.CommonFeed)
          .where("data.type", "==", FeedObjectTypes.JoinCommon)
          .get()
          .then((docs) => {
            docs.forEach((doc) => {
              batch.delete(doc.ref);
            });
          });

        batches.push(batch);
      })
    );

    return batches;
  };

  return await Promise.all(
    [...(await addGeneralDiscussionToCommons())].map((batch) => batch.commit())
  );
};

(async () => await migration())();
