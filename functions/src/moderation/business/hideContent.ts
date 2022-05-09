import { firestore } from 'firebase-admin';

import { UnauthorizedError } from '../../util/errors';
import { updateEntity } from './updateEntity';
import { MODERATION_FLAGS } from '../../shared/enums/MODERATION_FLAGS';
import { HideContentPayload } from '../../shared/types/HideContentPayload';
import { hideContentDataValidationScheme } from '../../shared/schemas/hideContent';
import { db } from '../../util';
import { getCommonModerators } from '../../commons/business';

/**
 * Handles hiding contents
 * @param hideContentPayload  - contains details of the content that needs to be hidden
 *                              itemId, commonId, userIf from the request, and type of the content
 *                              'discussion', 'discussionMessage' or 'proposals'
 * @return The item that was updated
 */
export const hideContent = async (hideContentPayload: HideContentPayload) => {

  const validatedHideContentPayload = await hideContentDataValidationScheme.validate(hideContentPayload);

  //Only users with permissions can hide content
  const { itemId, userId, type } = validatedHideContentPayload;

  const [moderator] = await getCommonModerators(validatedHideContentPayload.commonId)

  if (moderator !== userId) throw new UnauthorizedError()

  const item = (await db.collection(type).doc(itemId).get()).data();
  const updatedAt = firestore.Timestamp.now();

  const updatedItem = {
    ...item,
    moderation: {
      flag: MODERATION_FLAGS.hidden,
      reasons: item.moderation?.reasons || [],
      moderatorNote: item.moderation?.moderatorNote || '',
      updatedAt,
      reporter: userId,
      moderator: [userId],
    },
  };

  return await updateEntity(itemId, updatedItem, type);
};
