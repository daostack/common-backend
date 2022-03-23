import admin from 'firebase-admin';
import Timestamp = admin.firestore.Timestamp;

import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { ICommon } from '../../shared/interfaces/commons/ICommon';
import { proposalsDb } from '../../proposals/db';
import { commonsDb } from '../db';
import { createEvent } from '../../util/db/eventDbService';
import { CommonError } from '../../util/errors';
import { isCommonMember } from './';

/**
 * Adds a user to the members of the passed common. There is no validation
 * being done here and you should more than likely use `addCommonMemberByProposalId`
 *
 * @param common - The common, to which the user will be added
 * @param userId - The ID of the user, that will be added
 */
export const addCommonMember = async (common: ICommon, userId: string): Promise<ICommon> => {
  if (!isCommonMember(common, userId)) {
    common.members.push({
      userId,
      joinedAt: Timestamp.now(),
    });

    common.active = true;

    await commonsDb.update(common);

    await createEvent({
      userId,
      objectId: common.id,
      type: EVENT_TYPES.COMMON_MEMBER_ADDED,
    });
  }

  return common;
};

/**
 * Adds user to the common
 *
 * @param proposalId - The approved proposal
 *
 * @throws { CommonError } - If the passed proposal is not approved
 */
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

  await addCommonMember(common, proposal.proposerId);
};
