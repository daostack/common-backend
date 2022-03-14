import * as functions from 'firebase-functions';

import { env } from '../shared/configs/env';
import { RUNTIME_OPTIONS } from '../shared/configs/RUNTIME_OPTIONS';
import { commonApp, commonRouter } from '../util';
import { responseExecutor } from '../util/responseExecutor';

import { createCommon, updateCommon } from './business';
import * as triggers from './triggers';
import { commonDb } from './database';
import { deleteCommon } from './business/deleteCommon';
import { deactivateCommon } from './business/deactivateCommon';
import { immediateContribution } from './business/immediateContribution';

const router = commonRouter();

router.get('/search', async (req, res, next) => {
  await responseExecutor(
    async () => {
      return await commonDb.search(req.query);
    }, {
      req,
      res,
      next,
      successMessage: 'OK'
    });
});

router.post('/create', async (req, res, next) => {
  await responseExecutor(
    async () => {
      return await createCommon({
        ...req.body,
        userId: req.user.uid
      });
    }, {
      req,
      res,
      next,
      successMessage: 'Common created successfully'
    });
});

if (env.environment === 'staging' || env.environment === 'dev') {
  router.delete('/delete', async (req, res, next) => {
    await responseExecutor(
      async () => {
        logger.notice(`User ${ req.user.uid } is trying to delete common with ID ${ req.query.commonId }`);

        const common = await commonDb.get(req.query.commonId as string);

        return deleteCommon(common);
      }, {
        req,
        res,
        next,
        successMessage: 'Common deleted successfully'
      });
  });
}

router.post('/update', async (req, res, next) => (
  await responseExecutor(
    async () => {
      return await updateCommon({
        ...req.body,
        userId: req.user.uid
      });
    }, {
      req,
      res,
      next,
      successMessage: 'Common updated successfully'
    })
));

router.post('/deactivate', async (req, res, next) => {
  await responseExecutor(
    async () => {
      return await deactivateCommon({
        ...req.body,
        userId: req.user.uid
      });
    }, {
      req,
      res,
      next,
      successMessage: 'Common deactivated successfully'
    });
});

router.post('/immediate-contribution', async (req, res, next) => {
  await responseExecutor(
    async () => {
      return await immediateContribution({
        ...req.body,
        userId: req.user.uid
      });
    }, {
      req,
      res,
      next,
      successMessage: 'contributition successful'
    });
});

export const commonsApp = functions
  .runWith(RUNTIME_OPTIONS)
  .https.onRequest(commonApp(router));

export const commonTriggers = triggers;
