import { PROPOSAL_STATE } from "../../../shared/enums/governance/PROPOSALS";
import { CalculatedVotes, GlobalDefinition } from "../../../shared/interfaces/governance/proposals/BaseProposal";
import { RecursivePartial } from "../../../shared/utils/RecursivePartial";


interface CalculateFinalStateArgs {
    votes: RecursivePartial<CalculatedVotes>,
    global: GlobalDefinition
}

export const calculateFinalState = ({ votes, global }: CalculateFinalStateArgs) => {

    const { weightedApproved, weightedRejected, total, totalMembersWithVotingRight } = votes;
    const { maxReject, minApprove, quorum } = global

    logger.notice({ votes, global })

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