import { commonsDb } from "../../../commons/db";
import { PROPOSAL_STATE } from "../../../shared/enums/governance/PROPOSALS";
import { Proposal } from "../../../shared/interfaces/proposals/Proposal";


export const calculateFinalState = async (proposal: Proposal) => {
    const {
        votes: { weightedApproved, weightedRejected, total },
        global: { maxReject, minApprove, quorum }
    } = proposal;

    const { memberCount } = await commonsDb.get(proposal.data.args.commonId);

    if (
        weightedRejected <= maxReject &&
        weightedRejected < weightedApproved &&
        weightedApproved > minApprove &&
        (total / memberCount) > quorum / 100
    ) return PROPOSAL_STATE.PASSED
    return PROPOSAL_STATE.FAILED
}