import * as yup from 'yup';

import { validate } from '../../util/validate';

import { firestore } from 'firebase-admin';
import { ItemType, IModeration } from 'types';
import { hasPermission } from '../../users/business';
import { UnauthorizedError } from '../../util/errors';
import { updateEntity } from './updateEntity';
import { MODERATION_TYPES } from '../../shared/enums/MODERATION_TYPES';
import { MODERATION_FLAGS } from '../../shared/enums/MODERATION_FLAGS';
import { db } from '../../util';

const hideContentDataValidationScheme = yup.object({
  itemId: yup.string().required(),
  commonId: yup.string().required(),
  userId: yup.string().required(),
  type: yup.string()
     .oneOf(Object.values(MODERATION_TYPES)),
});

type HideContentPayload = yup.InferType<typeof hideContentDataValidationScheme>;

/**
 * Handles hiding contents
 * @param hideContentPayload  - contains details of the content that needs to be hidden
 *                              itemId, commonId, userIf from the request, and type of the content
 *                              'discussion', 'discussionMessage' or 'proposals'
 * @return The item that was updated
 */
export const hideContent = async (hideContentPayload: HideContentPayload): Promise<ItemType> => {

  await validate<HideContentPayload>(
    hideContentPayload,
    hideContentDataValidationScheme,
  );

	//Only users with permissions can hide content
  const { itemId, commonId, userId, type } = hideContentPayload;
  const isModerator = await hasPermission(userId, commonId);
  if (!isModerator) {
    throw new UnauthorizedError();
  }

  const item = (await db.collection(type).doc(itemId).get()).data();
  const updatedAt = firestore.Timestamp.now();
  let countdownPeriod = null;
  if (type === MODERATION_TYPES.proposals) {
    countdownPeriod = item?.countdownPeriod - (updatedAt.seconds - item.createdAt.seconds);
  }
  
  const updatedItem = {
    ...item,
    moderation: {
      flag: MODERATION_FLAGS.hidden,
      reasons: item.moderation?.reasons || [],
      moderatorNote: item.moderation?.moderatorNote || '',
      quietEnding: item.moderation?.quietEnding || null,
      updatedAt,
      countdownPeriod,
      reporter: userId,
      moderator: userId,
    } as IModeration,
  }

  return await updateEntity(itemId, updatedItem as ItemType, type);
}