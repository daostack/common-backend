import { CommonError } from './CommonError';
import { ERROR_CODES } from '../../shared/enums/ERROR_CODES';
import { STATUS_CODES } from '../../shared/enums/STATUS_CODES';

/**
 * The exception that is thrown when one of the arguments provided to a
 * method is not valid or when a method is invoked and at least one
 * of the passed arguments is null but should never be null.
 */
export class ArgumentError extends CommonError {
  // eslint-disable-next-line @typescript-eslint/explicit-module-boundary-types
  constructor(argument: string, argumentValue?: any) {
    super(`An argument (${argument}) error occurred!`, {
      argument,
      argumentValue,

      statusCode: STATUS_CODES.InternalServerError,
      errorCode:
        argumentValue
          ? ERROR_CODES.ArgumentError
          : ERROR_CODES.ArgumentNullError
    });
  }
}