import { EVENT_TYPES } from "../../../shared/enums/EVENT_TYPES"
import { PROPOSALS, PROPOSAL_STATE } from "../../../shared/enums/governance/PROPOSALS"
import { createEvent } from "../../../util/dbutils/eventDbService"
import { proposalsDb } from "../../db/proposals"
import { ProposalsCollection } from '../../db/proposals/ProposalsCollection';
import { DeleteCommon } from "../../../shared/interfaces/governance/proposals/DeleteCommon"
import { commonsDb } from "../../../commons/db/common"
import { CommonError } from "../../../util/errors"
import { genericWhere } from "../../../util/dbutils/genericWhere"
import { COMMON_REGISTERED } from "../../../shared/enums/COMMON_REGISTERED"
import { COMMON_STATE } from "../../../shared/enums/COMMON_STATE"
import { TransactionManager } from "../../../util/dbutils/TransactionManager"


export const deleteCommon = async (proposalId: string, manager: TransactionManager) => {
    logger.notice("trying to delete common", { proposalId })

    try {
    
        const proposal = await proposalsDb.get(proposalId, true, manager) as DeleteCommon

        const common = await commonsDb.get(proposal.data.args.commonId, true, manager)

        if (common.balance.amount > 1) throw new CommonError("Cannot delete common with positive balance", { proposalId, balance: common.balance })

        const activeProposals = await genericWhere(ProposalsCollection,
            {
                data: { args: { commonId: proposal.data.args.commonId } },
                state: [PROPOSAL_STATE.DISCUSSION, PROPOSAL_STATE.VOTING],
            }, { transaction: manager.transaction })

        const activeProposalsWithOutDeleteCommon = activeProposals.filter(proposal => proposal.type !== PROPOSALS.DELETE_COMMON)

        if (activeProposalsWithOutDeleteCommon.length) throw new CommonError("Cannot delete common with active proposals", { proposalId, activeProposals })

        await commonsDb.update({
            register: COMMON_REGISTERED.NA,
            state: COMMON_STATE.INACTIVE
        }, common.id, true, manager)

        await proposalsDb.update(proposal.id, { state: PROPOSAL_STATE.COMPLETED }, manager)

        await createEvent({
            type: EVENT_TYPES.DELETE_COMMON_PROPOSAL_COMPLETED,
            objectId: proposal.data.args.commonId,
            userId: proposal.data.args.proposerId
        }, manager);
    } catch (e) {
        logger.notice("Failed to delete common", { proposalId, error: e })
        await proposalsDb.update(proposalId, { state: PROPOSAL_STATE.FAILED })
    }
}