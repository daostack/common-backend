import { IUpdatableCommon } from "../../shared/interfaces/IUpdatableCommon";
import { commonDb } from "../database";
import { UnauthorizedError } from "../../util/errors";
import { createEvent } from "../../util/db/eventDbService";
import { EVENT_TYPES } from "../../shared/enums/EVENT_TYPES";
import { hasPermission } from "../../users/business";
import { validate } from "../../util/validate";
import { deactivateCommonDataValidationScheme } from "../../shared/schemas/deactivateCommonDataValidationScheme";
import { DeactivateCommonPayload } from "../../shared/types/DeactivateCommonPayload";
/**
 * Deactivating the common with active = false
 * @param commonId - the common id
 * @param userId - the current user
 * @return updatedCommon - the common doc after the update
 */

//curl -H 'authorization: {"uid":"DsFp7lzLWqcsoygIWnZs"}' http://localhost:5003/common-dev-dea4e/us-central1/commons/deactivate -d 'commonId=2bxGi5yAUJeQG4Aqivii'

export const deactivateCommon = async (
  payload: DeactivateCommonPayload
): Promise<IUpdatableCommon> => {
  await validate<DeactivateCommonPayload>(
    payload,
    deactivateCommonDataValidationScheme
  );
  if (!(await hasPermission(payload.userId, payload.commonId))) {
    throw new UnauthorizedError();
  }

  const updatedCommon = await commonDb.update({
    id: payload.commonId,
    active: false,
  } as IUpdatableCommon);

  await createEvent({
    userId: payload.userId,
    objectId: payload.commonId,
    type: EVENT_TYPES.COMMON_DEACTIVATED,
  });

  return updatedCommon;
};
