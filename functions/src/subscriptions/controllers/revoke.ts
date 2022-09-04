import { revokeMemberships } from '../business';
import { responseExecutor } from '../../util/responseExecutor';
import { NextFunction, Request, Response } from 'express';

export const revoke = async (req: Request, res: Response, next: NextFunction) => {
  await responseExecutor(async () => {
    await revokeMemberships();
  }, {
    req,
    res,
    next,
    successMessage: `Membership Revoked`,
  });
}

