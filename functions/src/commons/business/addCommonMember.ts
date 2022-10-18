import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { Common } from '../../shared/interfaces/commons/Common';
import { commonsDb } from '../db';
import { createEvent } from '../../util/db/eventDbService';
import { ArgumentError } from '../../util/errors';
import { isCommonMember } from './';
import { Reputation } from '../../shared/interfaces/governance/Reputation';
import { governanceDb } from '../../governance/db';
import { CircleIndex } from '../../shared/interfaces/governance/Circles';
import { CommonMembersSubcollectionDb } from '../db/commonMembers';
import { generateCirclesDataForCommonMember } from './generateCirclesDataForCommonMember';

export const addCommonMember = async (
  common: Common,
  userId: string,
  circles: CircleIndex[],
  reputation: Partial<Reputation>
) => {
  if (await isCommonMember(common.id, userId, false)) throw new ArgumentError("Already a common member", userId)

  const governance = await governanceDb.get({ commonId: common.id }, true)

  const circlesCommonMemberData = generateCirclesDataForCommonMember(governance.circles, circles)

  await CommonMembersSubcollectionDb.add(
    {
      commonId: common.id,
      commonMember: {
        ...circlesCommonMemberData,
        userId,
        reputation
      }
    })

  await commonsDb.update({ memberCount: common.memberCount + 1 }, common.id)

  await createEvent({
    userId,
    objectId: common.id,
    type: EVENT_TYPES.COMMON_MEMBER_ADDED,
  });
};