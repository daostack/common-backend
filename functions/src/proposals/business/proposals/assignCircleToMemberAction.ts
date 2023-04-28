import { db } from "../../../settings"
import { createEventTransactional } from "../../../util/db/eventDbService"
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
import { genericWhere } from "../../../util/db/genericWhere"
import { addCommonMember } from "../../../commons/business"
import { validateGov } from "../../../commons/business/validateGov"
import { CirclesMap } from "../../../shared/interfaces/governance/Circles"
import { CommonMembersSubcollection } from "../../../commons/db/commonMembers/CommonMembersSubcollection"
import { AssignCircleActionArgs } from "../../../shared/schemas/governance/assignCircle"
import { DbOperationType, TransactionOperationConfig } from "../../../util/db/operations"


export const assignCircleToMemberAction = async (args: AssignCircleActionArgs, config: TransactionOperationConfig, proposalId?: string) => {

    const { circleId, commonId, userId } = args

    const common = validateGov(await commonsDb.transactional.get({ transaction: config.transaction, commonId: commonId }, true), true)

    const commonMember = await CommonMembersSubcollectionDb.transactional.get({ transaction: config.transaction, commonId, userId }, true)

    const governance = await governanceDb.transactional.get({ governanceId: common?.governanceId, transaction: config.transaction }, true)

    findGovCircleWithIndex(governance.circles, circleId)

    if (proposalId) {
        let proposalsVotedOn: {
            countdownProposal: Proposal;
            vote: Vote;
            circles: CirclesMap;
        }[] = [];

        proposalsVotedOn = await resetVoteForUserOnProposals({ proposalId, commonId, commonMember, transaction: config.transaction });

        if (proposalsVotedOn.length) {
            await Promise.all(proposalsVotedOn.map(async ({ countdownProposal, vote }) => {
                await createEventTransactional({
                    type: EVENT_TYPES.PROCESS_VOTE,
                    objectIds: [vote.id, countdownProposal.id],
                    userId: vote.voterId
                }, config.transaction);
            }))
        }
    }

    config.transaction.set(CommonMembersSubcollection(commonId).doc(commonMember.id), {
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
        if (subCommonGovernance && subCommonGovernance.circles[0]) await addCommonMember(subCommon[0], userId, [subCommonGovernance.circles[0].id], true, config)
    }
}

export const executeAssignCircleToMemberProposal = async (proposalId: string) => {
    logger.notice("trying to assign circle to member", { proposalId })

    try {

        await db.runTransaction(async transaction => {
            const proposal = await proposalsDb.transactional.get(transaction, proposalId, true) as AssignCircle

            const { type, state, data: { args } } = proposal

            if (type !== PROPOSALS.ASSIGN_CIRCLE) throw new CommonError("Wrong proposal type", { proposalId, proposal })
            if (state !== PROPOSAL_STATE.PASSED) throw new CommonError("Proposal is not in passed state", { proposalId, proposal })

            await assignCircleToMemberAction(args, { type: DbOperationType.Transaction, transaction }, proposalId)

            await proposalsDb.transactional.update(transaction, proposal.id, { state: PROPOSAL_STATE.COMPLETED })

            await createEventTransactional({
                type: EVENT_TYPES.ASSIGN_CIRCLE_PROPOSAL_COMPLETED,
                objectId: args.commonId,
                userId: proposal.data.args.proposerId
            }, transaction);
        })


    } catch (e) {
        logger.error("Failed to assign a new circle", { proposalId, error: e })
        await proposalsDb.update(proposalId, { state: PROPOSAL_STATE.FAILED })

        return;
    }
}