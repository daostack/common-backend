import { CommonMember } from "../../../shared/interfaces/commons/CommonMember"
import { db } from "../../../settings"
import { createEvent } from "../../../util/db/eventDbService"
import { EVENT_TYPES } from "../../../shared/enums/EVENT_TYPES"
import { resetVoteForUserOnProposals } from "./resetVoteForUserOnProposals"

export const removeCircleFromMember = async (proposalId: string) => {

    const { proposalsVotedOn, newCircleBinary, commonMember } = await resetVoteForUserOnProposals(proposalId, 0);

    await db.runTransaction(async t => {
        t.set<CommonMember>(commonMember.ref, { circles: newCircleBinary }, { merge: true })
    })

    await Promise.all(proposalsVotedOn.map(async ({ countdownProposal, vote }) => {
        await createEvent({
            type: EVENT_TYPES.PROCESS_VOTE,
            objectIds: [vote.id, countdownProposal.id],
            userId: vote.voterId
        });
    }))
}