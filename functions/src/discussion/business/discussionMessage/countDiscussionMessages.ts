import { commonsDb } from "../../../commons/db"
import { proposalsDb } from "../../../proposals/db"
import { db } from "../../../settings"
import { DiscussionMessage } from "../../../shared/interfaces/discussions/DiscussionMessage"
import { num } from "../../../util/helpers/numeric"
import { discussionDb } from "../../db"

export const countDiscussionMessages = async (discussionMessage: DiscussionMessage, v: number) => {
    const discussionId = discussionMessage.discussionId
    let commonId: string
    try {
        const discussion = await discussionDb.getDiscussion(discussionId)
        commonId = discussion.commonId
        discussion.messageCount = num(discussion.messageCount) + v
        await discussionDb.updateDiscussion(discussionId, discussion)
    } catch {
        // probably connected to a proposal and not a discussion
    }

    if (!commonId) {
        try {
            const proposal = await proposalsDb.get(discussionId)
            commonId = proposal.data.args.commonId
            const messageCount = num(proposal.messageCount) + v
            await db.runTransaction(async t => {
                await proposalsDb.transactional.update(t, proposal.id, { messageCount })
            })
        } catch {
            logger.error("Message is not connected to a discussion or a proposal.", { discussionMessage });
        }
    }

    if (commonId) {
        try {
            const common = await commonsDb.get(commonId)
            await commonsDb.update({ messageCount: num(common.messageCount) + v }, common.id)
        } catch {
            logger.error("error updating common.messageCount", { commonId });
        }
    }
}
