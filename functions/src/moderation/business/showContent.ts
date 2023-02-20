import { Timestamp } from 'firebase-admin/firestore';

import { updateEntity } from './updateEntity';
import { ItemType } from '../../shared/types/ItemType';
import { Moderation } from '../../shared/interfaces/Moderation';
import { MODERATION_FLAGS } from '../../shared/enums/MODERATION_FLAGS';
import { ShowContentPayload } from '../../shared/types/ShowContentPayload';
import { showContentDataValidationScheme } from '../../shared/schemas/showContent';
import { db } from '../../util';
import { hasPermission } from '../../users/business';
import { CommonMembersSubcollectionDb } from '../../commons/db/commonMembers';
import { MODERATION_TYPES } from '../../shared/enums/MODERATION_TYPES';
import { ACTIONS } from '../../shared/enums/governance/ACTIONS';
import { governanceDb } from '../../governance/db';
import { getItemCommonId } from '../util/items';


export const showContent = async (showContentPayload: ShowContentPayload, userId: string) => {

  const validatedShowContentPayload = await showContentDataValidationScheme.validate(showContentPayload);

  const { itemId, type } = validatedShowContentPayload;

  const commonId = await getItemCommonId(itemId, type);

  const commonMember = await CommonMembersSubcollectionDb.get({ commonId, userId }, true)

  const governance = await governanceDb.get({ commonId }, true)

  if (type === MODERATION_TYPES.discussion) hasPermission({ commonMember, circles: governance.circles, key: ACTIONS.HIDE_OR_UNHIDE_DISCUSSION }, true)
  if (type === MODERATION_TYPES.discussionMessage) hasPermission({ commonMember, circles: governance.circles, key: ACTIONS.HIDE_OR_UNHIDE_MESSAGE }, true)
  if (type === MODERATION_TYPES.proposals) hasPermission({ commonMember, circles: governance.circles, key: ACTIONS.HIDE_OR_UNHIDE_PROPOSAL }, true)

  const item = (await db.collection(type).doc(itemId).get()).data();

  const updatedItem = {
    ...item,
    moderation: {
      ...item?.moderation,
      flag: MODERATION_FLAGS.visible,
      updatedAt: Timestamp.now(),
      moderator: userId,
    } as Moderation,
  };

  return await updateEntity(itemId, updatedItem as ItemType, type);
};
