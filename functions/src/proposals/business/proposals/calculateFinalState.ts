import { commonsDb } from "../../../commons/db";
import { PROPOSAL_STATE } from "../../../shared/enums/governance/PROPOSALS";
import { Proposal } from "../../../shared/interfaces/proposals/Proposal";


export const calculateFinalState = async (proposal: Proposal) => {
    const {
        votes: { totalWeightedApproved, totalWeightedRejected, totalVotes },
        global: { maxReject, minApprove, quorum }
    } = proposal;

    const { memberCount } = await commonsDb.get(proposal.data.args.commonId);

    if (
        totalWeightedRejected < maxReject &&
        totalWeightedRejected < totalWeightedApproved &&
        totalWeightedApproved > minApprove &&
        (totalVotes / memberCount) > quorum
    ) return PROPOSAL_STATE.PASSED
    return PROPOSAL_STATE.FAILED
}