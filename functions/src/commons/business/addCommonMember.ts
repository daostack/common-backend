import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { Common } from '../../shared/interfaces/commons/Common';
import { commonsDb } from '../db';
import { createEvent } from '../../util/db/eventDbService';
import { ArgumentError } from '../../util/errors';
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

  const circlesIds = circles.map(index => governance.circles[index].id);

  let allowedActions = {}
  let allowedProposals = {}

  circles.forEach(circle => {
    allowedActions = merge(allowedActions, governance.circles[circle].allowedActions)
    allowedProposals = merge(allowedProposals, governance.circles[circle].allowedProposals)
  })

  await CommonMembersSubcollectionDb.add(
    {
      commonId: common.id,
      commonMember: {
        userId,
        circles: circlesBin,
        circlesIds,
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