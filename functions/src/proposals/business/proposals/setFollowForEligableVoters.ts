import { inboxItemDb } from "../../../users/db/inbox";
import { isCommonMember } from "../../../commons/business";
import { commonFeedDb } from "../../../commons/db/commonFeed";
import { FeedObjectTypes, Proposal } from "../../../shared/interfaces";
import { feedItemFollowsDb } from "../../../users/db/feedItemFollows";
import { getAllEligableVotersForProposal } from "../../services/votes/getAllEligableVotersAndVotes";
import {
  AlreadyExistsError,
  DbOperationType,
  runManagerTransaction,
} from "../../../util";
import { extractFeedItemDataForInbox } from "../../../users/business/feedItemInbox";
import { commonFeedObjectUserUniqueDb } from "../../../commons/db/CommonFeedObjectUserUnique";
import { canAddFeedItemToInbox } from "../../../commons/business/canAddFeedItemToInbox";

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

        await runManagerTransaction(async (manager) => {
          const dbConfig = {
            manager,
            type: DbOperationType.TransactionManager,
          } as const;
          const follow = await feedItemFollowsDb.add(
            {
              type: FeedObjectTypes.Proposal,
              feedItemId: proposalFeedObject.id,
              emailSubscribed: true,
              pushSubscribed: true,
              commonId,
            },
            userId,
            dbConfig
          );
          const feedObjectUserUnique = await commonFeedObjectUserUniqueDb.get(
            proposalFeedObject.id,
            userId,
            commonId,
            false,
            dbConfig
          );
          const unread =
            !feedObjectUserUnique ||
            feedObjectUserUnique.count > 0 ||
            !feedObjectUserUnique.seen;
          if (canAddFeedItemToInbox(proposalFeedObject)) {
            await inboxItemDb.add(
              {
                type: "FeedItemFollow",
                itemId: follow.id,
                commonId,
                userId,
                itemUpdatedAt: proposalFeedObject.updatedAt,
                unread,
                ...extractFeedItemDataForInbox(proposalFeedObject),
              },
              dbConfig
            );
          }
        });
      } catch (err) {
        if (err instanceof AlreadyExistsError) return;
        logger.error("setFollowForEligableVoters", { err, proposal });
      }
    })
  );
};
