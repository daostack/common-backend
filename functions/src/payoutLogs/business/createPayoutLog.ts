import { validate } from '../../util/validate';
import { payoutLogDb } from '../database';
import { IPayoutLog } from '../../shared/interfaces/IPayoutLog';
import { CreatePayoutLogPayload } from '../../shared/types/CreatePayoutLogPayload';
import { createPayoutLogDataValidationScheme } from '../../shared/schemas/createPayoutLogDataValidationScheme';

/**
 * Creates payoutLog for the provided payload. Please note that this is
 * not *Authenticated* so use it with care
 *
 * @throws { ValidationError } - If there are validation errors in the payload
 * @throws { NotFoundError } - If there was no user found for the user id
 *
 * @param payload - The data from witch the common will be created
 *
 * @returns - The created common
 */
export const createPayoutLog = async (
  payload: CreatePayoutLogPayload
): Promise<IPayoutLog> => {
  await validate<CreatePayoutLogPayload>(
    payload,
    createPayoutLogDataValidationScheme
  );

  const payoutLog = await payoutLogDb.add({
    proposalId: payload.proposalId,
    description: payload.description
  });

  return payoutLog;
};
