import { PROPOSAL_STATE } from "../../../shared/enums/governance/PROPOSALS";
import { Proposal } from "../../../shared/interfaces/proposals/Proposal";


export const calculateFinalState = (proposal: Proposal) => {
    const {
        votes: { weightedApproved, weightedRejected, total, totalMembersWithVotingRight },
        global: { maxReject, minApprove, quorum }
    } = proposal;

    if (!totalMembersWithVotingRight) return PROPOSAL_STATE.FAILED

    if (minApprove === 0 && quorum === 0) {
        if (maxReject > 0 && weightedRejected <= maxReject) return PROPOSAL_STATE.PASSED
        if (maxReject > 0 && weightedRejected > maxReject) return PROPOSAL_STATE.FAILED
        if (maxReject === 0) return PROPOSAL_STATE.PASSED
    }

    if (
        weightedRejected <= maxReject &&
        weightedRejected < weightedApproved &&
        weightedApproved >= minApprove &&
        (total / totalMembersWithVotingRight) > quorum / 100
    ) return PROPOSAL_STATE.PASSED
    return PROPOSAL_STATE.FAILED
}