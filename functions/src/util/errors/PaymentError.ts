import { CommonError } from "./CommonError";
import { ERROR_CODES } from "../../shared/enums/ERROR_CODES";
import { STATUS_CODES } from "../../shared/enums/STATUS_CODES";

export class PaymentError extends CommonError {
  constructor(argument: string, argumentValue?: any) {
    super(`Payment failed!`, {
      argument,
      argumentValue,

      statusCode: STATUS_CODES.InternalServerError,
      errorCode: ERROR_CODES.PaymentError,
    });
  }
}
