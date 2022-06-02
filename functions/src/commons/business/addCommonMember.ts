import { firestore } from 'firebase-admin';

import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { Common } from '../../shared/interfaces/commons/Common';
import { commonsDb } from '../db';
import { createEvent } from '../../util/db/eventDbService';
import { ArgumentError } from '../../util/errors';
import { isCommonMember } from './';
import { Reputation } from '../../shared/interfaces/governance/Reputation';
import { CommonMembersSubcollection } from '../db/commonMembers';
import { governanceDb } from '../../governance/db';
import { circleIndex } from '../../shared/interfaces/governance/Circles';
import { generateCirclesBinaryNumber } from '../../util/helpers/circlesBinary';

export const addCommonMember = async (
  common: Common,
  userId: string,
  circles: circleIndex[],
  reputation: Partial<Reputation>
) => {
  if (await isCommonMember(common.id, userId)) throw new ArgumentError("Already a common member", userId)

  const governance = await governanceDb.get({ governanceId: common.governanceId })

  const circlesBin = generateCirclesBinaryNumber(circles)

  let allowedActions = {}
  let allowedProposals = {}

  circles.forEach(circle => {
    allowedActions = { ...allowedActions, ...governance.circles[circle].allowedActions }
    allowedProposals = { ...allowedProposals, ...governance.circles[circle].allowedProposals }
  })

  await CommonMembersSubcollection(common.id).doc(userId).set({
    userId,
    joinedAt: firestore.Timestamp.now(),
    tokenBalance: 0,
    circles: circlesBin,
    allowedActions,
    allowedProposals,
    reputation
  });

  await commonsDb.update({ memberCount: common.memberCount + 1 }, common.id)

  await createEvent({
    userId,
    objectId: common.id,
    type: EVENT_TYPES.COMMON_MEMBER_ADDED,
  });
};