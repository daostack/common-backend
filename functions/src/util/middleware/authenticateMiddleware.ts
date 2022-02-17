import { RequestHandler } from "express";
import { auth } from "firebase-admin";

import { CommonError, UnauthorizedError } from "../errors";
import { ERROR_CODES } from "../../shared/enums/ERROR_CODES";
import { STATUS_CODES } from "../../shared/enums/STATUS_CODES";
import { userDb } from "../../users/database";

export const authenticate: RequestHandler = async (req, _res, next) => {
  try {
    if (
      !req.headers.authorization ||
      typeof req.headers.authorization !== "string"
    ) {
      throw new UnauthorizedError();
    }

    try {
      // Use firebase-admin auth to verify the token passed in from the client header.
      // Decoding this token returns the userPayload and all the other token
      // claims you added while creating the custom token and adds them
      // to the express request object so they are easily accessible
      // from everywhere
      const { uid: userId } = await auth().verifyIdToken(
        req.headers.authorization
      );

      req.user = await userDb.get(userId);

      return next();
    } catch (error) {
      if (process.env.NODE_ENV !== "test" && process.env.NODE_ENV !== "dev") {
        throw new CommonError(
          "An error occurred while authenticating the user",
          {
            userMessage:
              "An error occurred during the authentication. Please log out and sign in again!",

            errorCode: ERROR_CODES.AuthenticationError,
            statusCode: STATUS_CODES.Unauthorized,

            error,
            errorString: JSON.stringify(error),
          }
        );
      } else {
        // Here we should only be on test environment
        logger.warn(`Testing authorization is being used! ${req.requestId}`);

        const parsedUser = JSON.parse(req.headers.authorization);

        if (typeof parsedUser === "object" && parsedUser.uid) {
          req.user = parsedUser;
        } else {
          throw new UnauthorizedError();
        }

        return next();
      }
    }
  } catch (e) {
    return next(e);
  }
};
