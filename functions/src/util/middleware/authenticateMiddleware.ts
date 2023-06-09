import { RequestHandler } from "express";
import { getAuth } from "firebase-admin/auth";

import { CommonError, UnauthorizedError } from "../errors";
import { ERROR_CODES, STATUS_CODES } from "../../shared/enums";
import { userDb } from "../../users/db";

export const authenticate: RequestHandler = async (req, _res, next) => {
  try {
    if (!req.headers.authorization) throw new UnauthorizedError();

    let userId: string;

    try {
      try {
        userId = (await getAuth().verifyIdToken(req.headers.authorization)).uid;
      } catch (e) {
        throw new CommonError("Authentication failed", {
          requestId: req.requestId,
        });
      }

      req.user = await userDb.get(userId, true);

      return next();
    } catch (error) {
      throw new CommonError("An error occurred while authenticating the user", {
        userMessage:
          "An error occurred during the authentication. Please log out and sign in again!",

        errorCode: ERROR_CODES.AuthenticationError,
        statusCode: STATUS_CODES.Unauthorized,

        error,
        errorString: JSON.stringify(error),
      });
    }
  } catch (e) {
    return next(e);
  }
};
