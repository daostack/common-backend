import { discussionDb, discussionMessageDb } from "../../discussion/db";
import { proposalsDb } from "../../proposals/db/proposals";
import { MODERATION_TYPES } from "../../shared/enums";

export const getItemCommonId = async (
  itemId: string,
  type: MODERATION_TYPES
) => {
  if (type === MODERATION_TYPES.discussion) {
    const discussion = await discussionDb.getDiscussion(itemId, true);
    return discussion.commonId;
  }

  if (type === MODERATION_TYPES.proposals) {
    const proposal = await proposalsDb.get(itemId, true);
    return proposal.data.args.commonId;
  }

  if (type === MODERATION_TYPES.discussionMessage) {
    const message = await discussionMessageDb.getDiscussionMessage(
      itemId,
      true
    );
    const discussion = await discussionDb.getDiscussion(
      message.discussionId,
      true
    );
    return discussion.commonId;
  }

  throw new Error(`Unexpected type ${type}`);
};
