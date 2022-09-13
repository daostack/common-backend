import { db } from "../../../settings"
import { createEvent } from "../../../util/db/eventDbService"
import { EVENT_TYPES } from "../../../shared/enums/EVENT_TYPES"
import { resetVoteForUserOnProposals } from "./resetVoteForUserOnProposals"
import { commonsDb } from "../../../commons/db"
import { CommonsCollection } from "../../../commons/db/CommonsCollection"
import { governanceDb } from "../../../governance/db"
import { PROPOSALS, PROPOSAL_STATE } from "../../../shared/enums/governance/PROPOSALS"
import { AssignCircle } from "../../../shared/interfaces/governance/proposals/AssignCircle"
import { CommonError } from "../../../util/errors"
import { proposalsDb } from "../../db/proposals"
import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers"
import { Proposal } from "../../../shared/interfaces/proposals/Proposal"
import { Vote } from "../../../shared/interfaces"
import { findGovCircleWithIndex } from "../../../util/helpers/findGovCircleWithIndex"
import { setCircleByBinaryIndex, SET_CIRCLES_BINARY_ACTION } from "../../../util/helpers/setCircleByBinaryIndex"
import { Common } from "../../../shared/interfaces/commons/Common"
import { genericWhere } from "../../../util/db/genericWhere"
import { addCommonMember } from "../../../commons/business"
import { validateGov } from "../../../commons/business/validateGov"


export const assignCircleToMember = async (proposalId: string) => {

    logger.notice("trying to assign circle to member", { proposalId })

    let proposalsVotedOn: {
        countdownProposal: Proposal;
        vote: Vote;
        circleBin: number;
    }[] = [];

    const { circleId, userId } = await db.runTransaction(async transaction => {

        const proposal = await proposalsDb.transactional.get(transaction, proposalId, true) as AssignCircle;
        const { type, state, data: { args: { circleId, commonId, userId } } } = proposal

        if (type !== PROPOSALS.ASSIGN_CIRCLE) throw new CommonError("Wrong proposal type", { proposalId, proposal })
        if (state !== PROPOSAL_STATE.PASSED) throw new CommonError("Proposal is not in passed state", { proposalId, proposal })

        const common = validateGov(await commonsDb.transactional.get({ transaction, commonId: commonId }, true), true)

        const commonMember = await CommonMembersSubcollectionDb.transactional.get({ transaction, commonId, userId }, true)

        const governance = await governanceDb.transactional.get({ governanceId: common?.governanceId, transaction }, true)

        const { circleIndex } = findGovCircleWithIndex(governance.circles, circleId, true)

        if (isNaN(circleIndex)) throw new CommonError('circle not found in governance', { proposal, governance })

        proposalsVotedOn = await resetVoteForUserOnProposals({ proposalId, commonId, commonMember, transaction });

        const { allowedActions, allowedProposals, newCircleBinary } = setCircleByBinaryIndex({
            govCircles: governance.circles,
            commonMemberCircles: commonMember.circles,
            index: circleIndex,
            action: SET_CIRCLES_BINARY_ACTION.ASSIGN
        })

        const circlesIdsSet = new Set([...commonMember.circlesIds])
        circlesIdsSet.add(circleId);
        const circlesIds = [...circlesIdsSet]

        await CommonMembersSubcollectionDb.transactional.update(
            {
                transaction,
                commonMemberId: commonMember.id,
                commonId: governance.commonId,
                update:
                    { circles: newCircleBinary, circlesIds, allowedActions, allowedProposals }
            })

        await proposalsDb.transactional.update(transaction, proposal.id, { state: PROPOSAL_STATE.COMPLETED })

        await createEvent({
            type: EVENT_TYPES.ASSIGN_CIRCLE_PROPOSAL_COMPLETED,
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
        await addCommonMember(subCommon[0], userId, [0], {})
    }
}