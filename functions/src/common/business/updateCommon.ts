import { ICommonUpdate } from "../../shared/interfaces/ICommonUpdate";
import { IUpdatableCommon } from "../../shared/interfaces/IUpdatableCommon";
import { commonDb } from "../database";
import { createCommonHistory } from "../../commonEditHistory/business";
import { UnauthorizedError } from "../../util/errors";
import { createEvent } from "../../util/db/eventDbService";
import { EVENT_TYPES } from "../../shared/enums/EVENT_TYPES";
import { validate } from "../../util/validate";
import { hasPermission } from "../../users/business";
import { updateCommonDataValidationScheme } from "../../shared/schemas/updateCommonDataValidationScheme";
import { UpdateCommonPayload } from "../../shared/types/UpdateCommonPayload";

/**
 * Updating the common with the new data in commonUpdate
 * @param payload - contains data of user and common updates
 * @return updatedCommon     - the common doc after the update
 */
export const updateCommon = async (
  payload: UpdateCommonPayload
): Promise<IUpdatableCommon> => {
  await validate<UpdateCommonPayload>(
    payload,
    updateCommonDataValidationScheme
  );
  const currCommon = await commonDb.get(payload.commonId);

  const canEditCommon = await hasPermission(payload.userId, payload.commonId);

  if (!canEditCommon) {
    throw new UnauthorizedError();
  }

  // the doc that was saved in the commonEditHistory collection
  const commonHistoryRecord = await createCommonHistory(
    payload as ICommonUpdate,
    currCommon
  );
  const updatedCommon = await commonDb.update({
    id: payload.commonId,
    ...payload.changes,
  } as IUpdatableCommon);

  await createEvent({
    userId: commonHistoryRecord.changedBy,
    objectId: commonHistoryRecord.commonId,
    type: EVENT_TYPES.COMMON_UPDATED,
  });

  return updatedCommon;
};
