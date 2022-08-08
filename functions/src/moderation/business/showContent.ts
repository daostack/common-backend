import { firestore } from 'firebase-admin';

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


export const showContent = async (showContentPayload: ShowContentPayload) => {

  const validatedShowContentPayload = await showContentDataValidationScheme.validate(showContentPayload);

  const { itemId, userId, type, commonId } = validatedShowContentPayload;

  const commonMember = await CommonMembersSubcollectionDb.get({ commonId, userId }, true)

  if (type === MODERATION_TYPES.discussion) await hasPermission({ commonMember, key: ACTIONS.HIDE_OR_UNHIDE_DISCUSSION }, true)
  if (type === MODERATION_TYPES.discussionMessage) await hasPermission({ commonMember, key: ACTIONS.HIDE_OR_UNHIDE_MESSAGE }, true)
  if (type === MODERATION_TYPES.proposals) await hasPermission({ commonMember, key: ACTIONS.HIDE_OR_UNHIDE_PROPOSAL }, true)

  const item = (await db.collection(type).doc(itemId).get()).data();

  const updatedItem = {
    ...item,
    moderation: {
      ...item.moderation,
      flag: MODERATION_FLAGS.visible,
      updatedAt: firestore.Timestamp.now(),
      moderator: userId,
    } as Moderation,
  };

  return await updateEntity(itemId, updatedItem as ItemType, type);
};
