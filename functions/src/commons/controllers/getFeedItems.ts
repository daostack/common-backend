import { Request, Response, NextFunction } from "express";
import { Timestamp } from "firebase-admin/firestore";
import { boolean, number, object, string } from "yup";
import { responseExecutor } from "../../util";
import { ArgumentError } from "../../util/errors";
import { commonsServices } from "../services";
import { isNil } from "lodash";

export const getFeedItems = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  await responseExecutor(
    async () => {
      const {
        commonId,
        startAfter,
        limit,
        userId,
        feedItemId,
        includeSubCommonsFeedItems,
      } = await object({
        commonId: string().uuid().required(),
        startAfter: string().optional(),
        limit: number().optional(),
        userId: string().optional(),
        feedItemId: string().optional(),
        includeSubCommonsFeedItems: boolean().default(false),
      }).validate({
        userId: req?.user?.uid,
        commonId: req.params?.commonId,
        startAfter: req.query?.startAfter,
        limit: req.query?.limit,
        includeSubCommonsFeedItems: req.query?.includeSubCommonsFeedItems,
        feedItemId: req.query?.feedItemId,
      });

      let startAfterTimestamp;

      if (startAfter) {
        try {
          const date = new Date(startAfter);
          startAfterTimestamp = Timestamp.fromDate(date);
        } catch (err) {
          throw new ArgumentError("startAfter");
        }
      }

      if (!isNil(limit) && (limit > 100 || limit < 1)) {
        throw new ArgumentError("limit");
      }

      return await commonsServices.getFeedItems({
        commonId,
        startAfter: startAfterTimestamp || undefined,
        limit,
        userId,
        includeSubCommonsFeedItems,
        feedItemId,
      });
    },
    {
      req,
      res,
      next,
      successMessage: "Ok",
    },
  );
};
