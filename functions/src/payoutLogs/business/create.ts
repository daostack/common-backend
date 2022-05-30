import { validate } from '../../util/validate';
import { payoutLogDb } from '../db';
import { IPayoutLog } from '../../shared/interfaces/IPayoutLog';
import { CreatePayoutLogPayload } from '../../shared/types/CreatePayoutLogPayload';
import { createPayoutLogDataValidationScheme } from '../../shared/schemas/createPayoutLog';

/**
 * Creates payoutLog for the provided payload.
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

  logger.notice(payload.description, payload)

  const payoutLog = await payoutLogDb.add({
    proposalId: payload.proposalId,
    description: payload.description,
    data: payload.data
  });

  return payoutLog;
};
