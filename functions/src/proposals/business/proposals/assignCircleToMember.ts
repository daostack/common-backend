import { db } from "../../../settings"
import { createEvent } from "../../../util/db/eventDbService"
import { EVENT_TYPES } from "../../../shared/enums/EVENT_TYPES"
import { resetVoteForUserOnProposals } from "./resetVoteForUserOnProposals"
import { numberToBinary } from "../../../util/helpers/circlesBinary"
import { merge } from "lodash"

export const assignCircleToMember = async (proposalId: string) => {

    logger.notice("trying to assign circle to member", { proposalId })

    const { proposalsVotedOn, newCircleBinary, commonMember, governance } = await resetVoteForUserOnProposals(proposalId, 1);

    // need to add destructure of actions/proposals from gov to common member
    await db.runTransaction(async t => {

        let allowedProposals = {}
        let allowedActions = {}

        const circles = Array.from(numberToBinary(newCircleBinary), Number)

        circles.forEach((bin, index) => {
            if (bin === 1) {
                allowedActions = merge(allowedActions, governance.circles[index].allowedActions)
                allowedProposals = merge(allowedProposals, governance.circles[index].allowedProposals)
            }
        })

        t.update(commonMember.ref, { circles: newCircleBinary, allowedActions, allowedProposals })
    })

    await Promise.all(proposalsVotedOn.map(async ({ countdownProposal, vote }) => {
        await createEvent({
            type: EVENT_TYPES.PROCESS_VOTE,
            objectIds: [vote.id, countdownProposal.id],
            userId: vote.voterId
        });
    }))
}