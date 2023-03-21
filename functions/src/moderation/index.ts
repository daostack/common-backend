import * as functions from 'firebase-functions';

import { commonApp, commonRouter } from '../util';
import { RUNTIME_OPTIONS, regions, VPC_CONNECTOR } from '../shared/configs/RUNTIME_OPTIONS';
import { responseExecutor } from '../util/responseExecutor';
import { reportContent } from './business/reportContent';
import { showContent } from './business/showContent';
import { hideContent } from './business/hideContent';
import { NextFunction, Request, Response } from 'express';

const router = commonRouter();

router.post('/report', async (req: Request, res: Response, next: NextFunction) => {
  await responseExecutor(
    async () => {
      return await reportContent({
        ...req.body,
        userId: req.user?.uid
      });
    }, {
    req,
    res,
    next,
    successMessage: 'Your report was accepted'
  });
});

router.post('/hide', async (req: Request, res: Response, next: NextFunction) => {
  await responseExecutor(
    async () => {
      return await hideContent({
        ...req.body,
        userId: req.user.uid
      });
    }, {
    req,
    res,
    next,
    successMessage: `Your ${req.body.type} was successfully hidden`
  });
});

router.post('/show', async (req: Request, res: Response, next: NextFunction) => {
  await responseExecutor(
    async () => {
      return await showContent({
        ...req.body,
        userId: req.user.uid
      });
    }, {
    req,
    res,
    next,
    successMessage: 'Content is now visible'
  });
});

export const moderationApp = functions.region(...regions)
  .runWith({ ...RUNTIME_OPTIONS, ...VPC_CONNECTOR })
  .https.onRequest(commonApp(router, {
    unauthenticatedRoutes: [
      "/report"
    ]
  }));
