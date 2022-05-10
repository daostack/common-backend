import { PROPOSAL_STATE } from '../../../shared/enums/governance/PROPOSALS';
import { STATUS_CODES } from '../../../shared/enums/STATUS_CODES';
import { isCommonMember } from '../../../commons/business';
import { CommonError } from '../../../util/errors';
import { proposalsDb } from '../../db';
import { finalizeProposal, isExpired } from '../../business';


export const checkVote = async (proposalId: string, voterId: string) => {

    // Get the required data
    const proposal = await proposalsDb.get(proposalId);

    // Check if the user is in that common
    if (!isCommonMember(proposal.data.args.commonId, voterId))
        throw new CommonError(
            'Cannot vote for proposals in commons that you are not member of',
            {
                statusCode: STATUS_CODES.Forbidden,
            }
        );

    // Check if the proposal is expired
    if (await isExpired(proposal)) {
        // If the proposal is not in final state finalize it
        if (proposal.state === PROPOSAL_STATE.COUNTDOWN) await finalizeProposal(proposal, PROPOSAL_STATE.FAILED);

        throw new CommonError(
            'Vote was tried to be cast on expired proposal',
            {
                userMessage: 'Cannot vote on expired proposals!',
                statusCode: STATUS_CODES.UnprocessableEntity,
            }
        );
    }
};
