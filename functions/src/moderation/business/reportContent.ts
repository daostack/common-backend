import { firestore } from "firebase-admin";

import { validate } from "../../util/validate";
import { IModeration } from "../../shared/interfaces/IModeration";
import { updateEntity } from "./updateEntity";
import { ItemType } from "../../shared/types/ItemType";
import { MODERATION_FLAGS } from "../../shared/enums/MODERATION_FLAGS";
import { ReportContentPayload } from "../../shared/types/ReportContentPayload";
import { reportContentDataValidationScheme } from "../../shared/schemas/reportContentDataValidationScheme";
import { db } from "../../util";

/**
 * Handles reporting proposals/membership requests/discussions/comments
 * @param  reportContentPayload   - contains details of the items that needs to be reported
 * @return The item that was updated
 */
export const reportContent = async (
  reportContentPayload: ReportContentPayload
): Promise<ItemType> => {
  await validate<ReportContentPayload>(
    reportContentPayload,
    reportContentDataValidationScheme
  );

  const { moderationData, userId, type } = reportContentPayload;

  // all common users should be able to report

  const item = (
    await db.collection(type).doc(moderationData.itemId).get()
  ).data();

  const updatedItem = {
    ...item,
    moderation: {
      flag: MODERATION_FLAGS.reported,
      reasons: moderationData.reasons.split(",") || [],
      moderatorNote: moderationData.moderatorNote || "",
      updatedAt: firestore.Timestamp.now(),
      moderator: "",
      reporter: userId,
    } as IModeration,
  };

  return await updateEntity(
    moderationData.itemId,
    updatedItem as ItemType,
    type
  );
};
