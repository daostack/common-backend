import { firestore } from 'firebase-admin';

import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { Common } from '../../shared/interfaces/commons/Common';
import { proposalsDb } from '../../proposals/db';
import { commonsDb } from '../db';
import { createEvent } from '../../util/db/eventDbService';
import { CommonError } from '../../util/errors';
import { isCommonMember } from './';
import { COMMON_STATE } from '../../shared/enums/COMMON_STATE';
import { Reputation } from '../../shared/interfaces/governance/Reputation';


export const addCommonMember = async (common: Common, userId: string, circles: { [key in string]: true }, reputation: Partial<Reputation>): Promise<Common> => {
  if (!isCommonMember(common, userId)) {
    await common.members.doc(userId).set({
      userId,
      joinedAt: firestore.Timestamp.now(),
      tokenBalance: 0,
      circles,
      reputation
    });

    common.state = COMMON_STATE.ACTIVE;

    await commonsDb.update(common, common.id);

    await createEvent({
      userId,
      objectId: common.id,
      type: EVENT_TYPES.COMMON_MEMBER_ADDED,
    });
  }

  return common;
};

// based on proposal id, member should be added with the circle
export const addCommonMemberByProposalId = async (proposalId: string): Promise<void> => {
  const proposal = await proposalsDb.get(proposalId);

  if (proposal.state !== 'passed')
    throw new CommonError('Cannot add user from proposal, for which the proposal is not approved', { proposalId });

  const common = await commonsDb.get(proposal.commonId);

  logger.info(
    'Adding a new member to the common',
    {
      common,
      proposal,
      newMemberId: proposal.proposerId,
    }
  );

  // SHOULD BE BASED ON MEMBER ADDMITANCE VALUES, placeholders
  await addCommonMember(common, proposal.proposerId, { 'x': true }, {});
};
