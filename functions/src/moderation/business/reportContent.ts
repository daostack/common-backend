import { Timestamp } from 'firebase-admin/firestore';

import { updateEntity } from './updateEntity';
import { MODERATION_FLAGS } from '../../shared/enums/MODERATION_FLAGS';
import { ReportContentPayload } from '../../shared/types/ReportContentPayload';
import { reportContentDataValidationScheme } from '../../shared/schemas/reportContent';
import { db } from '../../util';


/**
 * Handles reporting proposals/membership requests/discussions/comments
 * 
 * Any member can report (doesnt matter if member in common\
 *
 * @param  reportContentPayload   - contains details of the items that needs to be reported
 * @return The item that was updated
 */
export const reportContent = async (reportContentPayload: ReportContentPayload) => {
  const validatedReportContentPayloadawait = await reportContentDataValidationScheme.validate(reportContentPayload);

  const { moderationData, userId, type } = validatedReportContentPayloadawait;

  const item = (await db.collection(type).doc(moderationData.itemId).get()).data();

  const updatedItem = {
    ...item,
    moderation: {
      flag: MODERATION_FLAGS.reported,
      reasons: moderationData.reasons.split(',') || [],
      moderatorNote: moderationData.moderatorNote || '',
      updatedAt: Timestamp.now(),
      moderator: [''],
      reporter: userId || "anonymous"
    },
  };

  return await updateEntity(moderationData.itemId, updatedItem, type);
}
