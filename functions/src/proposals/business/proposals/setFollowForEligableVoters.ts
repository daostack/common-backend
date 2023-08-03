import { inboxItemDb } from "../../../users/db/inbox";
import { isCommonMember } from "../../../commons/business";
import { commonFeedDb } from "../../../commons/db/commonFeed";
import { FeedObjectTypes, Proposal } from "../../../shared/interfaces";
import { feedItemFollowsDb } from "../../../users/db/feedItemFollows";
import { getAllEligableVotersForProposal } from "../../services/votes/getAllEligableVotersAndVotes";
import { db } from "../../../settings";

export const setFollowForEligableVoters = async (proposal: Proposal) => {
  const {
    data: {
      args: { commonId },
    },
  } = proposal;

  const proposalFeedObject = await commonFeedDb.get(
    {
      id: proposal.id,
      commonId,
    },
    true
  );

  const { data: eligableVoters } = await getAllEligableVotersForProposal(
    proposal
  );

  await Promise.all(
    eligableVoters.map(async ({ userId }) => {
      try {
        await isCommonMember(userId, commonId, true);

        const follow = await feedItemFollowsDb.add(
          {
            type: FeedObjectTypes.Proposal,
            feedItemId: proposalFeedObject.id,
            emailSubscribed: true,
            pushSubscribed: true,
            commonId,
          },
          userId
        );

        if (follow) {
          await db.runTransaction(async (transaction) => {
            await inboxItemDb.transactional.add(
              {
                type: "FeedItemFollow",
                itemId: follow.id,
                userId,
                updatedAt: proposalFeedObject.updatedAt,
              },
              { transaction }
            );
          });
        }
      } catch (err) {
        logger.error("setFollowForEligableVoters", { err, proposal });
      }
    })
  );
};
