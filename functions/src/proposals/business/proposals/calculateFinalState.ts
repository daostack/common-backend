import { PROPOSAL_STATE } from "../../../shared/enums/governance/PROPOSALS";
import { Proposal } from "../../../shared/interfaces/proposals/Proposal";


export const calculateFinalState = async (proposal: Proposal) => {
    const {
        votes: { weightedApproved, weightedRejected, total, totalMembersWithVotingRight },
        global: { maxReject, minApprove, quorum }
    } = proposal;

    if (!totalMembersWithVotingRight) return PROPOSAL_STATE.FAILED

    if (
        weightedRejected <= maxReject &&
        weightedRejected < weightedApproved &&
        weightedApproved > minApprove &&
        (total / totalMembersWithVotingRight) > quorum / 100
    ) return PROPOSAL_STATE.PASSED
    return PROPOSAL_STATE.FAILED
}