import { RequestHandler } from 'express';
import { getAuth } from 'firebase-admin/auth';

import { CommonError, UnauthorizedError } from '../errors';
import { ERROR_CODES } from '../../shared/enums/ERROR_CODES';
import { STATUS_CODES } from '../../shared/enums/STATUS_CODES';
import { userDb } from '../../users/db';
import { ENVIRONMENTS } from '../../shared/enums/ENVIRONMENTS';

export const authenticate: RequestHandler = async (req, _res, next) => {
  try {
    if (!req.headers.authorization) throw new UnauthorizedError();

    let userId: string;

    try {
      if (process.env.NODE_ENV === ENVIRONMENTS.LOCAL) logger.warn(`Testing authorization is being used! ${req.requestId}`);

      try {
        userId = (await getAuth().verifyIdToken(req.headers.authorization)).uid
      } catch (e) {
        if (process.env.NODE_ENV === ENVIRONMENTS.LOCAL) {
          userId = JSON.parse(req.headers.authorization).uid
        }
        else throw new CommonError("Authentication failed", { requestId: req.requestId });
      }


      req.user = await userDb.get(userId, true);

      return next();
    } catch (error) {
      throw new CommonError('An error occurred while authenticating the user', {
        userMessage: 'An error occurred during the authentication. Please log out and sign in again!',

        errorCode: ERROR_CODES.AuthenticationError,
        statusCode: STATUS_CODES.Unauthorized,

        error,
        errorString: JSON.stringify(error)
      });
    }
  } catch (e) {
    return next(e);
  }
};
