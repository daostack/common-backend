import { payoutLogDb } from '../db';
import { CreatePayoutLog, createPayoutLogDataValidationScheme } from '../../shared/schemas/createPayoutLog';


export const createPayoutLog = async (payload: CreatePayoutLog) => {
  const validatedLog = await createPayoutLogDataValidationScheme.validate(payload);

  const payoutLog = await payoutLogDb.add({
    proposalId: validatedLog.proposalId,
    description: validatedLog.description,
    data: validatedLog.data
  });

  return payoutLog;
};
