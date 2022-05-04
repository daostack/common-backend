import { commonsDb } from "../../../commons/db"
import { governanceDb } from "../../../governance/db"
import { VOTE_OUTCOME } from "../../../shared/enums/VOTE_OUTCOME"
import { CommonError } from "../../../util/errors"
import { proposalsDb } from "../../db"


interface QuorumPayload {
    commonId: string
    proposalId: string
}

interface VoteTracker {
    [key: string]: {
        [VOTE_OUTCOME.APPROVED]: number
        [VOTE_OUTCOME.ABSTAINED]: number
        [VOTE_OUTCOME.REJECTED]: number
        totalInCommon: number
    }
}

export const quorumRequirementMet = async ({ commonId, proposalId }: QuorumPayload) => {
    const common = await commonsDb.get(commonId)
    const proposal = (await proposalsDb.get(proposalId, true));
    const governance = (await governanceDb.get({ commonId }));

    const voteTracker: Partial<VoteTracker> = {};

    for (const [circle, _definition] of Object.entries(proposal.global.quorum)) {
        if (!governance.circles[circle]) throw new CommonError("circle not found in governance!", { proposal, governance, common })
        voteTracker[circle] = {
            approved: 0,
            rejected: 0,
            abstained: 0,
            totalInCommon: 0
        }
    }

    await Promise.all(
        (await proposal.votes.collection.get()).docs.map(async vote => {
            const { voterId, outcome } = vote.data();

            const member = (await common.members.doc(voterId).get())

            const { circles } = member.data()

            const mostWeightedCircle: string =
                Object.keys(circles).reduce((a, b) =>
                    proposal.global.quorum[a].amount > proposal.global.quorum[b].amount ? a : b);

            voteTracker[mostWeightedCircle][outcome]++;
        }))


}