import { commonsDb } from "../../../commons/db/common";

export const countDiscussions = async (commonId: string, increment: number) => {
    if (commonId) {
        try {
            const { discussionCount } = await commonsDb.get(commonId, true)

            let current = discussionCount;

            if (isNaN(current) || current < 0) current = 0

            await commonsDb.update({ discussionCount: current + increment }, commonId)

        } catch {
            logger.error("error updating common discussionCount", { commonId });
        }
    }

}
