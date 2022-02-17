import { firestore } from "firebase-admin";

import { validate } from "../../util/validate";
import { hasPermission } from "../../users/business";
import { UnauthorizedError } from "../../util/errors";
import { updateEntity } from "./updateEntity";
import { ItemType } from "../../shared/types/ItemType";
import { IModeration } from "../../shared/interfaces/IModeration";
import { MODERATION_TYPES } from "../../shared/enums/MODERATION_TYPES";
import { MODERATION_FLAGS } from "../../shared/enums/MODERATION_FLAGS";
import { HideContentPayload } from "../../shared/types/HideContentPayload";
import { hideContentDataValidationScheme } from "../../shared/schemas/hideContentDataValidationScheme";
import { db } from "../../util";

/**
 * Handles hiding contents
 * @param hideContentPayload  - contains details of the content that needs to be hidden
 *                              itemId, commonId, userIf from the request, and type of the content
 *                              'discussion', 'discussionMessage' or 'proposals'
 * @return The item that was updated
 */
export const hideContent = async (
  hideContentPayload: HideContentPayload
): Promise<ItemType> => {
  await validate<HideContentPayload>(
    hideContentPayload,
    hideContentDataValidationScheme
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
    countdownPeriod =
      item?.countdownPeriod - (updatedAt.seconds - item.createdAt.seconds);
  }

  const updatedItem = {
    ...item,
    moderation: {
      flag: MODERATION_FLAGS.hidden,
      reasons: item.moderation?.reasons || [],
      moderatorNote: item.moderation?.moderatorNote || "",
      quietEnding: item.moderation?.quietEnding || null,
      updatedAt,
      countdownPeriod,
      reporter: userId,
      moderator: userId,
    } as IModeration,
  };

  return await updateEntity(itemId, updatedItem as ItemType, type);
};
