import { firestore } from 'firebase-admin';

import { UnauthorizedError } from '../../util/errors';
import { updateEntity } from './updateEntity';
import { getNewCountdown } from '../../util/helpers/getNewCountdown';
import { ItemType } from '../../shared/types/ItemType';
import { Moderation } from '../../shared/interfaces/Moderation';
import { MODERATION_TYPES } from '../../shared/enums/MODERATION_TYPES';
import { MODERATION_FLAGS } from '../../shared/enums/MODERATION_FLAGS';
import { ShowContentPayload } from '../../shared/types/ShowContentPayload';
import { showContentDataValidationScheme } from '../../shared/schemas/showContent';
import { db } from '../../util';
import { getCommonModerators } from '../../commons/business';

/**
 * Handles making content visible again
 * @param  showContentPayload   - contains details of the item that needs to be visible again
 * @return The item that was updated
 */
export const showContent = async (showContentPayload: ShowContentPayload) => {

  const validatedShowContentPayload = await showContentDataValidationScheme.validate(showContentPayload);

  //Only users with permissions can make content visible
  const { itemId, userId, type } = validatedShowContentPayload;

  const [moderator] = await getCommonModerators(showContentPayload.commonId)

  if (moderator !== userId) throw new UnauthorizedError()

  const item = (await db.collection(type).doc(itemId).get()).data();

  // if showing item when in quiet ending period, we need to reset countdown to quietEndingPeriod
  let quietEnding = null;
  if (type === MODERATION_TYPES.proposals) {
    quietEnding = getNewCountdown(
      item.moderation?.updatedAt.seconds + item?.countdownPeriod,
      item.quietEndingPeriod
    );
  }

  const updatedItem = {
    ...item,
    moderation: {
      ...item.moderation,
      flag: MODERATION_FLAGS.visible,
      updatedAt: firestore.Timestamp.now(),
      quietEnding,
      moderator: userId,
    } as Moderation,
  };

  return await updateEntity(itemId, updatedItem as ItemType, type);
};
