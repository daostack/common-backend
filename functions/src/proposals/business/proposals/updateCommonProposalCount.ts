import { commonsDb } from '../../../commons/db'
import { num } from '../../../util/helpers/numeric'

export const countProposals = async (commonId: string, v: number) => {
    try {
        if (commonId) {
            const common = await commonsDb.get(commonId)
            await commonsDb.update({ proposalCount: num(common.proposalCount) + v }, common.id)
        }
    } catch {
        logger.error("error updating common.proposalCount", { commonId });
    }
}
