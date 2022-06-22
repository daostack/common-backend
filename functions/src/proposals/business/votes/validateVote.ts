import { isCommonMember } from '../../../commons/business';
import { CommonError } from '../../../util/errors';
import { proposalsDb } from '../../db';
import { isExpired } from '..';
import { PROPOSAL_STATE } from '../../../shared/enums/governance/PROPOSALS';
import { CommonMembersSubcollectionDb } from '../../../commons/db/commonMembers';
import { hasPermission } from '../../../users/business';
import { ACTIONS } from '../../../shared/enums/governance/ACTIONS';


export const validateVote = async (proposalId: string, voterId: string) => {
    const proposal = await proposalsDb.get(proposalId, true);

    if (!await isCommonMember(proposal.data.args.commonId, voterId))
        throw new CommonError('Cannot vote for proposals in commons that you are not member of');

    const commonMember = await CommonMembersSubcollectionDb.get({ commonId: proposal.data.args.commonId, userId: voterId })

    if (!await hasPermission({ commonMember, key: ACTIONS.CREATE_VOTE })) throw new CommonError("User not permitted to create vote", { proposalId, voterId })

    if (!proposal.global.weights.find(({ circles }) => commonMember.circles & circles)) throw new CommonError("User has no voting weight", { proposalId, voterId })

    if (proposal.state !== PROPOSAL_STATE.VOTING) throw new CommonError("Proposal is not in voting", { proposalId, voterId })

    if (await isExpired(proposal, PROPOSAL_STATE.VOTING)) throw new CommonError('Vote was tried to be cast on expired proposal');
};
