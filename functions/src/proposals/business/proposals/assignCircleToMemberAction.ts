import { createEvent, genericWhere } from "../../../util"
import { EVENT_TYPES } from "../../../shared/enums/EVENT_TYPES"
import { resetVoteForUserOnProposals } from "./resetVoteForUserOnProposals"
import { commonsDb } from "../../../commons/db/common"
import { CommonsCollection } from "../../../commons/db/common/CommonsCollection"
import { governanceDb } from "../../../governance/db"
import { PROPOSALS, PROPOSAL_STATE } from "../../../shared/enums/governance/PROPOSALS"
import { AssignCircle } from "../../../shared/interfaces/governance/proposals/AssignCircle"
import { CommonError } from "../../../util/errors"
import { proposalsDb } from "../../db/proposals"
import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers"
import { Proposal } from "../../../shared/interfaces/proposals/Proposal"
import { Vote } from "../../../shared/interfaces"
import { findGovCircleWithIndex } from "../../../util/helpers/findGovCircleWithIndex"
import { Common } from "../../../shared/interfaces/commons/Common"
import { addCommonMember } from "../../../commons/business"
import { validateGov } from "../../../commons/business/validateGov"
import { CirclesMap } from "../../../shared/interfaces/governance/Circles"
import { CommonMembersSubcollection } from "../../../commons/db/commonMembers/CommonMembersSubcollection"
import { AssignCircleActionArgs } from "../../../shared/schemas/governance/assignCircle"
import { TransactionManager } from "../../../util/dbutils/TransactionManager"


export const assignCircleToMemberAction = async (args: AssignCircleActionArgs, manager: TransactionManager, proposalId?: string) => {

    const { circleId, commonId, userId } = args

    const common = validateGov(await commonsDb.get(commonId, true, manager), true)

    const commonMember = await CommonMembersSubcollectionDb.get({commonId, userId }, true, manager)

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
        circleIds: [...new Set([...commonMember.circleIds, circleId])]
    }, { merge: true })

    const subCommon = await genericWhere<Common>(
        CommonsCollection,
        {
            directParent: { circleId }
        }
    )

    if (subCommon.length) {
        const subCommonGovernance = await governanceDb.get({ commonId: subCommon[0].id }, false)
        if (subCommonGovernance && subCommonGovernance.circles[0]) await addCommonMember(subCommon[0], userId, [subCommonGovernance.circles[0].id], true, manager)
    }
}

export const executeAssignCircleToMemberProposal = async (proposalId: string, manager: TransactionManager) => {
    logger.notice("trying to assign circle to member", { proposalId })

    try {
        
        const proposal = await proposalsDb.get(proposalId, true, manager) as AssignCircle

        const { type, state, data: { args } } = proposal

        if (type !== PROPOSALS.ASSIGN_CIRCLE) throw new CommonError("Wrong proposal type", { proposalId, proposal })
        if (state !== PROPOSAL_STATE.PASSED) throw new CommonError("Proposal is not in passed state", { proposalId, proposal })

        await assignCircleToMemberAction(args, manager, proposalId);

        await proposalsDb.update(proposal.id, { state: PROPOSAL_STATE.COMPLETED }, manager);

        await createEvent({
            type: EVENT_TYPES.ASSIGN_CIRCLE_PROPOSAL_COMPLETED,
            objectId: args.commonId,
            userId: proposal.data.args.proposerId
        }, manager);

    } catch (e) {
        logger.error("Failed to assign a new circle", { proposalId, error: e })
        await proposalsDb.update(proposalId, { state: PROPOSAL_STATE.FAILED })

        return;
    }
}