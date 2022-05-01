import { Common } from '../../shared/interfaces/commons/Common';
import { commonsDb } from '../../commons/db'

export const countProposals = async (commonId: string, v: number) => {
    try {
        if (commonId) {
            const common: Common = await commonsDb.get(commonId)
            let x: number = common.proposalCount; if (!x) x = 0
            common.proposalCount = x + v
            await commonsDb.update(common, common.id)
        }
    } catch {
        logger.error("error updating common.discussionCount", { commonId });
    }
}
