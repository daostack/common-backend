import { db } from "../../../settings"
import { createEventTransactional } from "../../../util/dbutils/eventDbService"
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
import { Transaction } from 'firebase-admin/firestore'
import { commonsServices } from "../../../commons/services"


export const removeCircleFromMemberAction = async (args: RemoveCircleActionArgs, transaction: Transaction, proposalId?: string) => {

    const { circleId, commonId, userId } = args

    const common = validateGov(await commonsDb.transactional.get({ transaction, commonId: commonId }, true), true)

    const commonMember = await CommonMembersSubcollectionDb.transactional.get({ transaction, commonId, userId }, true)

    if (commonMember.circleIds.length === 1) throw "Unable to leave last circle, leave common instead."

    const governance = await governanceDb.transactional.get({ governanceId: common?.governanceId, transaction }, true)

    findGovCircleWithIndex(governance.circles, circleId)

    if (proposalId) {
        let proposalsVotedOn: {
            countdownProposal: Proposal;
            vote: Vote;
            circles: CirclesMap;
        }[] = [];

        proposalsVotedOn = await resetVoteForUserOnProposals({ proposalId, commonId, commonMember, transaction });

        if (proposalsVotedOn.length) {
            await Promise.all(proposalsVotedOn.map(async ({ countdownProposal, vote }) => {
                await createEventTransactional({
                    type: EVENT_TYPES.PROCESS_VOTE,
                    objectIds: [vote.id, countdownProposal.id],
                    userId: vote.voterId
                }, transaction);
            }))
        }
    }

    transaction.set(CommonMembersSubcollection(commonId).doc(commonMember.id), {
        circleIds: [...new Set([...commonMember.circleIds.filter(id => id !== circleId)])]
    }, { merge: true })


    const subCommon = await genericWhere<Common>(
        CommonsCollection,
        {
            directParent: { circleId }
        }
    )

    if (subCommon.length) {
        await commonsServices.leave({ userId, commonId: subCommon[0].id })
    }
}

export const executeRemoveCircleFromMemberProposal = async (proposalId: string) => {
    logger.notice("trying to remove circle to member", { proposalId })

    try {

        await db.runTransaction(async transaction => {
            const proposal = await proposalsDb.transactional.get(transaction, proposalId, true) as RemoveCircle

            const { type, state, data: { args } } = proposal

            if (type !== PROPOSALS.REMOVE_CIRCLE) throw new CommonError("Wrong proposal type", { proposalId, proposal })
            if (state !== PROPOSAL_STATE.PASSED) throw new CommonError("Proposal is not in passed state", { proposalId, proposal })

            await removeCircleFromMemberAction(args, transaction, proposalId)

            await proposalsDb.transactional.update(transaction, proposal.id, { state: PROPOSAL_STATE.COMPLETED })

            await createEventTransactional({
                type: EVENT_TYPES.REMOVE_CIRCLE_PROPOSAL_COMPLETED,
                objectId: proposal.data.args.commonId,
                userId: proposal.data.args.proposerId
            }, transaction);
        })


    } catch (e) {
        logger.error("Failed to remove a new circle", { proposalId, error: e })
        await proposalsDb.update(proposalId, { state: PROPOSAL_STATE.FAILED })

        return;
    }
}