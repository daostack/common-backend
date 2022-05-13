import { proposalsDb } from "../../db"
import { PROPOSAL_STATE } from "../../../shared/enums/governance/PROPOSALS"
import { CommonError } from "../../../util/errors"

export const countVotes = async (proposalId: string) => {
    const proposal = await proposalsDb.get(proposalId, true)

    if (proposal.state !== PROPOSAL_STATE.COUNTDOWN) throw new CommonError("Unable to process vote for finalized proposal", { proposalId })



}