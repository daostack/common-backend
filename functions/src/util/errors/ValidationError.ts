import * as yup from 'yup';

import { CommonError } from './CommonError';
import { ERROR_CODES } from '../../shared/enums/ERROR_CODES';
import { STATUS_CODES } from '../../shared/enums/STATUS_CODES';


/**
 * The validation error occurs if an input value does not match
 * the expected data type, range or pattern of the data field.
 */
export class ValidationError extends CommonError {
  constructor(validationError: yup.ValidationError) {
    super('Validation failed', {
      userMessage: 'The request cannot be processed, because the validation failed',
      statusCode: STATUS_CODES.UnprocessableEntity,
      errorCode: ERROR_CODES.ValidationError,

      errors: validationError.errors
    });
  }
}