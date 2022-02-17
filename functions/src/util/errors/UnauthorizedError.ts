import express from "express";

import { ERROR_CODES } from "../../shared/enums/ERROR_CODES";
import { STATUS_CODES } from "../../shared/enums/STATUS_CODES";
import { CommonError } from "./CommonError";

/**
 * The error that is thrown when authentication or authorization
 * fails for the passed security tokens.
 */
export class UnauthorizedError extends CommonError {
  // eslint-disable-next-line @typescript-eslint/explicit-module-boundary-types
  constructor(req?: express.Request, rest?: any) {
    super("Unauthorized request was made", {
      req: {
        headers: req?.headers,
        query: req?.query,
        body: req?.body,
      },
      rest,

      statusCode: STATUS_CODES.Unauthorized,
      errorCode: ERROR_CODES.AuthenticationError,
    });
  }
}
