import { firestore } from 'firebase-admin';

import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { Common } from '../../shared/interfaces/commons/Common';
import { proposalsDb } from '../../proposals/db';
import { commonsDb } from '../db';
import { createEvent } from '../../util/db/eventDbService';
import { ArgumentError, CommonError } from '../../util/errors';
import { isCommonMember } from './';
import { Reputation } from '../../shared/interfaces/governance/Reputation';
import { MemberAdmittance } from '../../shared/interfaces/governance/proposals/MemberAdmittance';
import { PROPOSAL_STATE } from '../../shared/enums/governance/PROPOSALS';
import { CommonMembersSubcollection } from '../db/commonMembers';


export const addCommonMemberByProposalId = async (proposalId: string) => {
  const proposal = await proposalsDb.get(proposalId) as MemberAdmittance;

  if (proposal.state !== PROPOSAL_STATE.PASSED && !proposal.local.optimisticAdmittance)
    throw new CommonError('Cannot add user from proposal, for which the proposal is not approved and member and member admittance is not optimistic', { proposalId });

  const common = await commonsDb.get(proposal.data.args.commonId);

  logger.info(
    'Adding a new member to the common',
    {
      common,
      proposal,
      newMemberId: proposal.data.args.proposerId,
    }
  );

  await addCommonMember(common, proposal.data.args.proposerId, { [proposal.data.args.circle || proposal.local.defaultCircle]: true }, {});
};


export const addCommonMember = async (
  common: Common,
  userId: string,
  circles: { [key in string]: true },
  reputation: Partial<Reputation>
) => {

  if (await isCommonMember(common.id, userId)) throw new ArgumentError("Already a common member", userId)

  await CommonMembersSubcollection(common.id).doc(userId).set({
    userId,
    joinedAt: firestore.Timestamp.now(),
    tokenBalance: 0,
    circles,
    reputation
  });

  await commonsDb.update({ memberCount: common.memberCount + 1 }, common.id)

  await createEvent({
    userId,
    objectId: common.id,
    type: EVENT_TYPES.COMMON_MEMBER_ADDED,
  });

  return common;
};