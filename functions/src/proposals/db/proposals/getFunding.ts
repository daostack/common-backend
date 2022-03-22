import {
    ArgumentError,
    CommonError,
    NotFoundError,
} from '../../../util/errors';
import { IFundingRequestProposal } from '../../../shared/interfaces/proposals/IFundingRequestProposal';
import { PROPOSAL_TYPES } from '../../../shared/enums/PROPOSAL_TYPES';
import { ProposalsCollection } from '../';

/**
 * Gets funding request by id
 *
 * @param proposalId - The ID of the proposal, that you want to find
 *
 * @throws { ArgumentError } - If the proposalId param is with falsy value
 * @throws { NotFoundError } - If the proposal is not found
 * @throws { CommonError } - If the proposal is found, but is not funding request
 *
 * @returns - The found proposal
 */
export const getFundingRequest = async (proposalId: string): Promise<IFundingRequestProposal> => {
    if (!proposalId)
        throw new ArgumentError('proposalId', proposalId);

    const proposal = (
        await ProposalsCollection
            .doc(proposalId)
            .get()
    ).data();

    if (!proposal)
        throw new NotFoundError(proposalId, 'proposal');

    if (proposal.type !== PROPOSAL_TYPES.FUNDING_REQUEST)
        throw new CommonError(
            'Proposal found, but is not funding request',
            { proposal }
        );

    return proposal;
};
