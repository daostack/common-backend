import {
  DbOperationType,
  UnauthorizedError,
  getAppContext,
  responseExecutor,
} from "../../util";
import { NextFunction, Request, Response } from "express";
import { object, string } from "yup";
import { commonNotionIntegrationDb } from "../db/commonNotionIntegration";

const payloadSchema = object({
  commonId: string().uuid().required(),
});

export const getCommonNotionSyncProgress = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      const { commonId } = await payloadSchema.validate({
        commonId: req.params?.commonId,
      });
      const integration = await commonNotionIntegrationDb.get(
        { id: commonId },
        true,
        { type: DbOperationType.NonAtomic }
      );
      if (!integration.syncLease) {
        return {
          progress: null,
        };
      }
      const { queuesManager } = getAppContext();
      const syncJob = await queuesManager.notionApiQueue.getJob(
        integration.syncLease.jobId
      );
      return {
        progress: syncJob ? syncJob.progress : null,
      };
    },
    {
      req,
      res,
      next,
      successMessage: "",
    }
  );
};
