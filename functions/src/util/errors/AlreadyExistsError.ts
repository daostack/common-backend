import { CommonError } from "./CommonError";
import { ERROR_CODES } from "../../shared/enums/ERROR_CODES";
import { STATUS_CODES } from "../../shared/enums/STATUS_CODES";

/**
 * Thrown when trying to create an already existing resource,
 * or modify a resource by using creation
 */
export class AlreadyExistsError extends CommonError {
  // eslint-disable-next-line @typescript-eslint/explicit-module-boundary-types
  constructor(resource: string) {
    super(`Resource (${resource}) already exists!`, {
      resource,

      statusCode: STATUS_CODES.InternalServerError,
      errorCode: ERROR_CODES.AlreadyExists,
    });
  }
}
