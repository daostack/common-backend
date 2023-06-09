import { CommonError } from "./CommonError";
import { ERROR_CODES, STATUS_CODES } from "../../shared/enums";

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
