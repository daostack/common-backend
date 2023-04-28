import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { Common } from '../../shared/interfaces/commons/Common';
import { commonsDb } from '../db/common';
import { createEvent } from '../../util/db/eventDbService';
import { ArgumentError } from '../../util/errors';
import { isCommonMember } from './';
import { CommonMembersSubcollectionDb } from '../db/commonMembers';
import { DbOperationConfig } from '../../util/db/operations';

export const unsafeAddCommonMember = async(
  common: Common,
  userId: string,
  circleIds: string[],
  rulesAccepted: boolean, 
  config?: DbOperationConfig) => {

  await CommonMembersSubcollectionDb.add(
    {
      commonId: common.id,
      commonMember: {
        circleIds,
        userId,
        rulesAccepted
      }
    }, config)

  await commonsDb.update({ memberCount: common.memberCount + 1 }, common.id,  true, config)

  await createEvent({
    userId,
    objectId: common.id,
    type: EVENT_TYPES.COMMON_MEMBER_ADDED,
  }, config);
}

export const addCommonMember = async (
  common: Common,
  userId: string,
  circleIds: string[],
  rulesAccepted: boolean,
  config?: DbOperationConfig
) => {
  if (await isCommonMember(common.id, userId, false, config)) throw new ArgumentError("Already a common member", userId)
  unsafeAddCommonMember(common, userId, circleIds, rulesAccepted, config);
};