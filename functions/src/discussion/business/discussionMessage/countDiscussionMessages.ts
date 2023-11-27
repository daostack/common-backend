import { commonsDb } from "../../../commons/db/common";
import { DiscussionMessage } from "../../../shared/interfaces";
import { num } from "../../../util/helpers";
import { discussionDb } from "../../db";

export const countDiscussionMessages = async (
  discussionMessage: DiscussionMessage,
  v: number
) => {
  const discussionId = discussionMessage.discussionId;
  try {
    const discussion = await discussionDb.getDiscussion(discussionId, true);
    const messageCount = num(discussion.messageCount) + v;
    await discussionDb.updateDiscussion(discussionId, { messageCount });

    const commonIds = [discussion.commonId, ...discussion.linkedCommonIds];
    await Promise.all(
      commonIds.map(async (commonId) => {
        try {
          const common = await commonsDb.get(commonId, true);
          await commonsDb.update(
            { messageCount: num(common.messageCount) + v },
            common.id
          );
        } catch (e) {
          logger.error("error updating common messageCount", { discussion, e });
        }
      })
    );
  } catch (e) {
    logger.error("Error occured on `countDiscussionMessages`", e);
  }
};
