import { ICommon } from '../../shared/interfaces/commons/ICommon';
import { commonsDb } from '../../commons/db'

export async function countProposals(commonId: string, v: number) {
    try {
        if ( commonId ) {
            let common: ICommon = await commonsDb.get( commonId )
            let x : number = common.proposalCount; if ( !x ) x = 0
            common.proposalCount = x + v
            await commonsDb.update( common )
        }
    } catch {
        logger.error("error updating common.discussionCount");
    }
}
