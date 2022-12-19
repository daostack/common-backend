import { db } from "../../../settings"
import { createEvent } from "../../../util/db/eventDbService"
import { EVENT_TYPES } from "../../../shared/enums/EVENT_TYPES"
import { resetVoteForUserOnProposals } from "./resetVoteForUserOnProposals"
import { PROPOSALS, PROPOSAL_STATE } from "../../../shared/enums/governance/PROPOSALS"
import { CommonError } from "../../../util/errors"
import { proposalsDb } from "../../db/proposals"
import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers"
import { Proposal } from "../../../shared/interfaces/proposals/Proposal"
import { Vote } from "../../../shared/interfaces"
import { RemoveCircle } from "../../../shared/interfaces/governance/proposals/RemoveCircle"
import { Common } from "../../../shared/interfaces/commons/Common"
import { genericWhere } from "../../../util/db/genericWhere"
import { commonsServices } from "../../../commons/services"
import { CirclesMap } from "../../../shared/interfaces/governance/Circles"
import { CommonMembersSubcollection } from "../../../commons/db/commonMembers/CommonMembersSubcollection"
import { CommonsCollection } from "../../../commons/db/CommonsCollection"


export const removeCircleFromMember = async (proposalId: string) => {

    logger.notice("trying to remove circle from member", { proposalId })

    let proposalsVotedOn: {
        countdownProposal: Proposal;
        vote: Vote;
        circles: CirclesMap;
    }[] = [];

    const { circleId, userId } = await db.runTransaction(async transaction => {

        const proposal = await proposalsDb.transactional.get(transaction, proposalId, true) as RemoveCircle;
        const { type, state, data: { args: { circleId, commonId, userId } } } = proposal

        if (type !== PROPOSALS.REMOVE_CIRCLE) throw new CommonError("Wrong proposal type", { proposalId, proposal })
        if (state !== PROPOSAL_STATE.PASSED) throw new CommonError("Proposal is not in passed state", { proposalId, proposal })

        const commonMember = await CommonMembersSubcollectionDb.transactional.get({ transaction, commonId, userId }, true)

        proposalsVotedOn = await resetVoteForUserOnProposals({ proposalId, commonId, commonMember, transaction });

        transaction.set(CommonMembersSubcollection(commonId).doc(commonMember.id), {
            circleIds: commonMember.circleIds.filter(id => id !== circleId)
        }, { merge: true })


        await proposalsDb.transactional.update(transaction, proposal.id, { state: PROPOSAL_STATE.COMPLETED })

        await createEvent({
            type: EVENT_TYPES.REMOVE_CIRCLE_PROPOSAL_COMPLETED,
            objectId: proposal.data.args.commonId,
            userId: proposal.data.args.proposerId
        });

        return { circleId, userId };
    })

    if (proposalsVotedOn.length) {
        await Promise.all(proposalsVotedOn.map(async ({ countdownProposal, vote }) => {
            await createEvent({
                type: EVENT_TYPES.PROCESS_VOTE,
                objectIds: [vote.id, countdownProposal.id],
                userId: vote.voterId
            });
        }))
    }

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