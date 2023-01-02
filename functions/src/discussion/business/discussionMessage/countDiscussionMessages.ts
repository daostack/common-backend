import { commonsDb } from "../../../commons/db/common"
import { DiscussionMessage } from "../../../shared/interfaces/discussions/DiscussionMessage"
import { num } from "../../../util/helpers/num"
import { discussionDb } from "../../db"

export const countDiscussionMessages = async (discussionMessage: DiscussionMessage, v: number) => {
    const discussionId = discussionMessage.discussionId
    try {
        const discussion = await discussionDb.getDiscussion(discussionId, true)
        discussion.messageCount = num(discussion.messageCount) + v
        await discussionDb.updateDiscussion(discussionId, discussion)

        if (discussion.commonId) {
            try {
                const common = await commonsDb.get(discussion.commonId, true)
                await commonsDb.update({ messageCount: num(common.messageCount) + v }, common.id)
            } catch (e) {
                logger.error("error updating common messageCount", { discussion, e });
            }
        }
    } catch (e) {
        logger.error('Error occured on `countDiscussionMessages`', e)
    }
}
