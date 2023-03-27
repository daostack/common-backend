import { createEvent } from "../../../util/dbutils/eventDbService"
import { EVENT_TYPES } from "../../../shared/enums/EVENT_TYPES"
import { resetVoteForUserOnProposals } from "./resetVoteForUserOnProposals"
import { commonsDb } from "../../../commons/db/common"
import { CommonsCollection } from "../../../commons/db/common/CommonsCollection"
import { governanceDb } from "../../../governance/db"
import { PROPOSALS, PROPOSAL_STATE } from "../../../shared/enums/governance/PROPOSALS"
import { RemoveCircle } from "../../../shared/interfaces/governance/proposals/RemoveCircle"
import { CommonError } from "../../../util/errors"
import { proposalsDb } from "../../db/proposals"
import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers"
import { Proposal } from "../../../shared/interfaces/proposals/Proposal"
import { Vote } from "../../../shared/interfaces"
import { findGovCircleWithIndex } from "../../../util/helpers/findGovCircleWithIndex"
import { Common } from "../../../shared/interfaces/commons/Common"
import { genericWhere } from "../../../util/dbutils/genericWhere"
import { validateGov } from "../../../commons/business/validateGov"
import { CirclesMap } from "../../../shared/interfaces/governance/Circles"
import { CommonMembersSubcollection } from "../../../commons/db/commonMembers/CommonMembersSubcollection"
import { RemoveCircleActionArgs } from "../../../shared/schemas/governance/removeCircle"
import { commonsServices } from "../../../commons/services"
import { TransactionManager } from "../../../util/dbutils/TransactionManager"


export const removeCircleFromMemberAction = async (args: RemoveCircleActionArgs, manager: TransactionManager, recurse: boolean, authUserId?: string, proposalId?: string) => {

    const { circleId, commonId, userId } = args

    const common = validateGov(await commonsDb.get(commonId, true, manager), true)

    const commonMember = await CommonMembersSubcollectionDb.get({ commonId, userId }, true, manager)

    if (commonMember.circleIds.length === 1) throw "Unable to leave last circle, leave common instead."

    const governance = await governanceDb.get({ governanceId: common?.governanceId }, true, manager)

    findGovCircleWithIndex(governance.circles, circleId)

    if (proposalId) {
        let proposalsVotedOn: {
            countdownProposal: Proposal;
            vote: Vote;
            circles: CirclesMap;
        }[] = [];

        proposalsVotedOn = await resetVoteForUserOnProposals({ proposalId, commonId, commonMember }, manager);

        if (proposalsVotedOn.length) {
            await Promise.all(proposalsVotedOn.map(async ({ countdownProposal, vote }) => {
                await createEvent({
                    type: EVENT_TYPES.PROCESS_VOTE,
                    objectIds: [vote.id, countdownProposal.id],
                    userId: vote.voterId
                }, manager);
            }))
        }
    }

    manager.set(CommonMembersSubcollection(commonId).doc(commonMember.id), {
        circleIds: [...new Set([...commonMember.circleIds.filter(id => id !== circleId)])]
    }, { merge: true })


    /** if recurse is true, leave the subcommon associated to this circle */
    if (recurse) {
        const subCommon = await genericWhere<Common>(
            CommonsCollection,
            {
                directParent: { circleId }
            }
        )
    
        if (subCommon.length) {
            /** potential recursive call if removeCircle was called from the leave service */
            await commonsServices.leave({ userId, commonId: subCommon[0].id }, manager, authUserId)
    }
    }
}

export const executeRemoveCircleFromMemberProposal = async (proposalId: string, manager: TransactionManager) => {
    logger.notice("trying to remove circle to member", { proposalId })

    try {
        
        const proposal = await proposalsDb.get(proposalId, true, manager) as RemoveCircle

        const { type, state, data: { args } } = proposal

        if (type !== PROPOSALS.REMOVE_CIRCLE) throw new CommonError("Wrong proposal type", { proposalId, proposal })
        if (state !== PROPOSAL_STATE.PASSED) throw new CommonError("Proposal is not in passed state", { proposalId, proposal })

        await removeCircleFromMemberAction(args, manager, true, undefined, proposalId)

        await proposalsDb.update(proposal.id, { state: PROPOSAL_STATE.COMPLETED }, manager)

        await createEvent({
            type: EVENT_TYPES.REMOVE_CIRCLE_PROPOSAL_COMPLETED,
            objectId: proposal.data.args.commonId,
            userId: proposal.data.args.proposerId
        }, manager);
    
    } catch (e) {
        logger.error("Failed to remove a new circle", { proposalId, error: e })
        await proposalsDb.update(proposalId, { state: PROPOSAL_STATE.FAILED })

        return;
    }
}