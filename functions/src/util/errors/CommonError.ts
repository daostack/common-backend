import { v4 as uuidv4 } from 'uuid';

import { ERROR_CODES } from '../../shared/enums/ERROR_CODES';
import { STATUS_CODES } from '../../shared/enums/STATUS_CODES';

interface IErrorData {
  userMessage?: string;
  statusCode?: number;
  errorCode?: string;

  [key: string]: any;
}

export interface ICommonError {
  name: string;
  message: string;
  errorId: string;
  errorCode: string;
  userMessage: string;
  statusCode: number;
  data: any;
}

/**
 * The base error of the project. All other errors must be derived
 * from the CommonError and in all cases, for witch we do
 * no have custom error the CommonError must be used
 */
export class CommonError extends Error implements ICommonError {
  public errorId: string;
  public errorCode: string;
  public userMessage: string;
  public statusCode: number;
  public name: string;
  public data: any;

  /**
   * Creates new common error
   *
   * @param message - the error message (required)
   * @param data - more data, related to the error (optional)
   */
  constructor(
    message: string,
    data: IErrorData = {}
  ) {
    logger.error(message, data)
    const errorId = uuidv4();
    super(`${message} (${errorId})`);
    Error.captureStackTrace(this, this.constructor);

    this.errorId = errorId;

    this.name = "Common Error";

    this.errorCode = data.errorCode || ERROR_CODES.GenericError;
    this.statusCode = data.statusCode || STATUS_CODES.InternalServerError;
    this.userMessage = data.userMessage || 'Something bad happened.';

    this.data = data;
  }
}
