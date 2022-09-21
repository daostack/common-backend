import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { Common } from '../../shared/interfaces/commons/Common';
import { commonsDb } from '../db';
import { createEvent } from '../../util/db/eventDbService';
import { ArgumentError, CommonError } from '../../util/errors';
import { isCommonMember } from './';
import { Reputation } from '../../shared/interfaces/governance/Reputation';
import { governanceDb } from '../../governance/db';
import { CircleIndex } from '../../shared/interfaces/governance/Circles';
import { generateCirclesBinaryNumber } from '../../util/helpers/circlesBinary';
import { CommonMembersSubcollectionDb } from '../db/commonMembers';
import { merge } from 'lodash';

export const addCommonMember = async (
  common: Common,
  userId: string,
  circles: CircleIndex[],
  reputation: Partial<Reputation>
) => {
  if (await isCommonMember(common.id, userId, false)) throw new ArgumentError("Already a common member", userId)

  const governance = await governanceDb.get({ commonId: common.id }, true)

  const circlesBin = generateCirclesBinaryNumber(circles)
  const circlesMap = circles.reduce((prev, next) => {
    const circle = governance.circles[next];
    if (!circle) throw new CommonError("could not find cirlce in governance", { circleIndex: next, circles, userId, common })
    return { ...prev, [next]: circle.id }
  }, {})

  let allowedActions = {}
  let allowedProposals = {}

  circles.forEach(circleIndex => {
    const circle = governance.circles[circleIndex];
    if (!circle) throw new CommonError("could not find cirlce in governance", { circleIndex, circles, userId, common })

    allowedActions = merge(allowedActions, circle.allowedActions)
    allowedProposals = merge(allowedProposals, circle.allowedProposals)
  })

  await CommonMembersSubcollectionDb.add(
    {
      commonId: common.id,
      commonMember: {
        userId,
        circles: { bin: circlesBin, map: circlesMap },
        allowedActions,
        allowedProposals,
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