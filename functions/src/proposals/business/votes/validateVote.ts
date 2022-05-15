import { isCommonMember } from '../../../commons/business';
import { CommonError } from '../../../util/errors';
import { proposalsDb } from '../../db';
import { isExpired } from '..';


export const validateVote = async (proposalId: string, voterId: string) => {
    const proposal = await proposalsDb.get(proposalId);

    if (!await isCommonMember(proposal.data.args.commonId, voterId))
        throw new CommonError('Cannot vote for proposals in commons that you are not member of');

    if (await isExpired(proposal))
        throw new CommonError('Vote was tried to be cast on expired proposal');
};
