import { commonsDb } from '../../../commons/db/common'
import { num } from '../../../util/helpers/num'

export const countProposals = async (commonId: string, v: number) => {
    try {
        if (commonId) {
            const common = await commonsDb.get(commonId, true)
            await commonsDb.update({ proposalCount: num(common.proposalCount) + v }, common.id)
        }
    } catch {
        logger.error("error updating common.proposalCount", { commonId });
    }
}
