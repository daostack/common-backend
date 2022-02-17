import { CommonError } from "./errors";

interface IExternalErrorData {
  errorCode: string;

  message?: string;
  userMessage?: string;

  [key: string]: any;
}

export const externalRequestExecutor = async <T = any>(
  func: () => T | Promise<T>,
  data: IExternalErrorData
): Promise<T> => {
  try {
    return await func();
  } catch (err) {
    logger.warn("External error response: ", {
      data: err.response?.data,
      error: err,
    });

    throw new CommonError(
      data.message || `External service failed. ErrorCode: ${data.errorCode}`,
      {
        userMessage:
          "Request to external service failed. Please try again later",
        data,
        response: err.response?.data,
      }
    );
  }
};
