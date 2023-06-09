import { db } from "../settings";
import { COLLECTIONS, SUBCOLLECTIONS, PROPOSAL_STATE } from "../shared/enums";
import { Timestamp } from "firebase-admin/firestore";
import { Proposal, Vote, CommonMember, Governance } from "../shared/interfaces";
import { v4 } from "uuid";
import { generateCirclesDataForCommonMember } from "../commons/business/generateCirclesDataForCommonMember";

/**
 * Adds a nullable vote for members who didn't case a vote to finalized proposals
 */
const migration = async () => {
  const fillEmptyVotes = async () => {
    const batches: FirebaseFirestore.WriteBatch[] = [];

    const finalizedProposals = (
      await db
        .collection(COLLECTIONS.Proposals)
        .where("state", "in", [
          PROPOSAL_STATE.COMPLETED,
          PROPOSAL_STATE.FAILED,
          PROPOSAL_STATE.PASSED,
          PROPOSAL_STATE.RETRACTED,
        ])
        .get()
    ).docs;

    await Promise.all(
      finalizedProposals.map(async (proposal) => {
        let batch = db.batch();

        const proposalData = proposal.data() as Proposal;
        const goveranceData = (
          await db
            .collection(COLLECTIONS.Governance)
            .where("commonId", "==", proposalData.data.args.commonId)
            .get()
        )?.docs[0]?.data() as Governance;

        if (!goveranceData) return;
        if (!proposalData.data?.args) return;

        const votes = (
          await db
            .collection(COLLECTIONS.Proposals)
            .doc(proposal.id)
            .collection(SUBCOLLECTIONS.Votes)
            .get()
        ).docs.map((doc) => doc.data()) as Vote[];
        const commonMembers = (
          await db
            .collection(COLLECTIONS.Commons)
            .doc(proposalData.data.args.commonId)
            .collection(SUBCOLLECTIONS.Members)
            .get()
        ).docs.map((doc) => doc.data()) as CommonMember[];
        const notVotedMembers = new Set();

        await Promise.all(
          commonMembers.map(async (member, index) => {
            if (!votes.find((vote) => vote.voterId === member.userId)) {
              const circlesData = generateCirclesDataForCommonMember(
                goveranceData.circles,
                member.circleIds
              );
              if (
                proposalData.global.weights.find(
                  ({ circles }) => circlesData.circles.bin & circles.bin
                )
              ) {
                notVotedMembers.add(member.userId);
                const id = v4();

                if (index % 500 === 0) {
                  batches.push(batch);
                  batch = db.batch();
                } else if (index === commonMembers.length - 1) {
                  batches.push(batch);
                }

                batch.set(
                  db
                    .collection(COLLECTIONS.Proposals)
                    .doc(proposal.id)
                    .collection(SUBCOLLECTIONS.Votes)
                    .doc(id),
                  {
                    id,
                    outcome: null,
                    voterId: member.userId,
                    commonId: proposalData.data.args.commonId,
                    proposalId: proposal.id,
                    createdAt: Timestamp.now(),
                    updatedAt: Timestamp.now(),
                  }
                );
              }
            }
          })
        );

        batch.set(
          proposal.ref,
          {
            votes: {
              notVoted: notVotedMembers.size || 0,
              totalMembersWithVotingRight:
                proposalData.votes.total + notVotedMembers.size,
            },
          },
          { merge: true }
        );
      })
    );

    return batches;
  };

  return await Promise.all(
    [...(await fillEmptyVotes())].map((batch) => batch.commit())
  );
};

(async () => await migration())();
