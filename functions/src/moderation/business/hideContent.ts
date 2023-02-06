import { Timestamp } from 'firebase-admin/firestore';

import { updateEntity } from './updateEntity';
import { MODERATION_FLAGS } from '../../shared/enums/MODERATION_FLAGS';
import { HideContentPayload } from '../../shared/types/HideContentPayload';
import { hideContentDataValidationScheme } from '../../shared/schemas/hideContent';
import { db } from '../../util';
import { CommonMembersSubcollectionDb } from '../../commons/db/commonMembers';
import { ACTIONS } from '../../shared/enums/governance/ACTIONS';
import { MODERATION_TYPES } from '../../shared/enums/MODERATION_TYPES';
import { hasPermission } from '../../users/business';
import { governanceDb } from '../../governance/db';
import { getItemCommonId } from '../util/items';


export const hideContent = async (hideContentPayload: HideContentPayload, userId: string) => {

  const  { itemId, type } = await hideContentDataValidationScheme.validate(hideContentPayload);

  const commonId = await getItemCommonId(itemId, type);

  const commonMember = await CommonMembersSubcollectionDb.get({ commonId, userId }, true)

  const governance = await governanceDb.get({ commonId }, true)

  if (type === MODERATION_TYPES.discussion) hasPermission({ commonMember, circles: governance.circles, key: ACTIONS.HIDE_OR_UNHIDE_DISCUSSION }, true)
  if (type === MODERATION_TYPES.discussionMessage) hasPermission({ commonMember, circles: governance.circles, key: ACTIONS.HIDE_OR_UNHIDE_MESSAGE }, true)
  if (type === MODERATION_TYPES.proposals) hasPermission({ commonMember, circles: governance.circles, key: ACTIONS.HIDE_OR_UNHIDE_PROPOSAL }, true)

  const item = (await db.collection(type).doc(itemId).get()).data();
  const updatedAt = Timestamp.now();

  const updatedItem = {
    ...item,
    moderation: {
      flag: MODERATION_FLAGS.hidden,
      reasons: item?.moderation?.reasons || [],
      moderatorNote: item?.moderation?.moderatorNote || '',
      updatedAt,
      reporter: userId,
      moderator: [userId],
    },
  };

  return await updateEntity(itemId, updatedItem, type);
};
