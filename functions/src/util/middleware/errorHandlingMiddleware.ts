import express from "express";
import { createErrorResponse } from "../createErrorResponse";

import { CommonError, ICommonError } from "../errors";
import { ValidationError } from "yup";

export const errorHandling = async (
  err: Error,
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
): Promise<void> => {
  if ((err as ICommonError).errorId) {
    createErrorResponse(req, res, err as ICommonError);
  } else if (err instanceof ValidationError) {
    createErrorResponse(
      req,
      res,
      new CommonError(`Validation issue: ${err.message}`, {
        statusCode: 400,
        errors: buildYupErrorPayload(err),
      })
    );
  } else {
    logger.warn("Error that is not CommonError occurred. Raw error: ", err);

    createErrorResponse(
      req,
      res,
      new CommonError(
        err.message || (err as unknown as string) || "Something bad happened",
        err
      )
    );
  }

  next();
};

const buildYupErrorPayload = (yupValidationError: ValidationError) => {
  const yupValidationResultErrors =
    yupValidationError.inner && yupValidationError.inner.length > 0
      ? yupValidationError.inner
      : [yupValidationError];

  return yupValidationResultErrors.reduce<
    { message: string; propertyPath?: string; type?: string; received: any }[]
  >((errorsResult, err: ValidationError) => {
    const { path: propertyPath, message: yupErrorMessage, type, value } = err;
    if (
      errorsResult.find(
        ({ propertyPath: accPropertyPath }) => accPropertyPath === propertyPath
      )
    ) {
      return errorsResult;
    }

    const received =
      propertyPath !== undefined ? value[propertyPath] : "undefined";

    return errorsResult.concat({
      message: yupErrorMessage,
      propertyPath,
      type,
      received: received !== undefined ? received : "undefined",
    });
  }, []);
};
