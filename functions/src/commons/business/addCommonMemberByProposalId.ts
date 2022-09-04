
import { proposalsDb } from '../../proposals/db';
import { commonsDb } from '../db';
import { CommonError } from '../../util/errors';
import { MemberAdmittance } from '../../shared/interfaces/governance/proposals/MemberAdmittance';
import { PROPOSAL_STATE } from '../../shared/enums/governance/PROPOSALS';
import { addCommonMember } from './addCommonMember';
import { createEvent } from '../../util/db/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';

export const addCommonMemberByProposalId = async (proposalId: string) => {
  const proposal = await proposalsDb.get(proposalId, true) as MemberAdmittance;

  if (proposal.state !== PROPOSAL_STATE.PASSED && !proposal.local.optimisticAdmittance)
    throw new CommonError('Cannot add user from proposal, for which the proposal is not approved and member and member admittance is not optimistic', { proposalId });

  const common = await commonsDb.get(proposal.data.args.commonId, true);

  logger.info(
    'Adding a new member to the common',
    {
      common,
      proposal,
      newMemberId: proposal.data.args.proposerId,
    }
  );

  await addCommonMember(common, proposal.data.args.proposerId, [proposal.local.defaultCircle], {});

  await proposalsDb.update(proposal.id, { state: PROPOSAL_STATE.COMPLETED })

  await createEvent({
    type: EVENT_TYPES.REQUEST_TO_JOIN_COMPLETED,
    objectId: proposal.data.args.commonId,
    userId: proposal.data.args.proposerId
  });
};
