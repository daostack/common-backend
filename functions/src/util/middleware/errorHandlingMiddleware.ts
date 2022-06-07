import express from 'express';
import { createErrorResponse } from '../createErrorResponse';

import { CommonError } from '../errors';
import { ICommonError } from '../errors/CommonError';

export const errorHandling = async (err: Error, req: express.Request, res: express.Response, next: express.NextFunction): Promise<void> => {

  if ((err as ICommonError).errorId) {
    createErrorResponse(req, res, err as ICommonError);
  } else {
    logger.warn('Error that is not CommonError occurred. Raw error: ', err);

    createErrorResponse(req, res, new CommonError(
      err.message || err as unknown as string || 'Something bad happened',
      {
        error: err,
        errorString: JSON.stringify(err)
      }
    ));
  }

  next();
};
