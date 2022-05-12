import { STATUS_CODES } from '../../../shared/enums/STATUS_CODES';
import { isCommonMember } from '../../../commons/business';
import { CommonError } from '../../../util/errors';
import { proposalsDb } from '../../db';
import { isExpired } from '..';


export const validateVote = async (proposalId: string, voterId: string) => {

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
        throw new CommonError(
            'Vote was tried to be cast on expired proposal',
            {
                userMessage: 'Cannot vote on expired proposals!',
                statusCode: STATUS_CODES.UnprocessableEntity,
            }
        );
    }
};
