import { revokeMemberships } from '../business';
import { responseExecutor } from '../../util/responseExecutor';

export const revoke = async (req, res, next) => {
  await responseExecutor(async () => {
    await revokeMemberships();
  }, {
    req,
    res,
    next,
    successMessage: `Membership Revoked`,
  });
}

