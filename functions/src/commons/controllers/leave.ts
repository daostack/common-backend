import { UnauthorizedError, responseExecutor } from "../../util";
import { leaveCommonDataValidationScheme } from "../../shared/schemas";
import { commonsServices } from "../services";
import { NextFunction, Request, Response } from "express";
import { commonsDb } from "../db/common";
import { db } from "../../settings";
import { removeCircleFromMemberAction } from "../../proposals/business";

export const leave = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      const validated = await leaveCommonDataValidationScheme.validate({
        ...req.body,
        userId: req.user.uid,
      });

      const { userId, commonId } = validated;

      const common = await commonsDb.get(commonId, true);

      if (common?.directParent && common?.directParent.circleId) {
        const parentCommonId = common.directParent.commonId;
        const circleId = common.directParent.circleId;
        return await db.runTransaction(async (transaction) => {
          try {
            return await removeCircleFromMemberAction(
              {
                circleId,
                commonId: parentCommonId,
                userId,
              },
              transaction
            );
          } catch (err) {
            if (
              typeof err === "string" &&
              err.includes("leave common instead")
            ) {
              return await commonsServices.leave(validated);
            }
            throw err;
          }
        });
      }

      return await commonsServices.leave(validated);
    },
    {
      req,
      res,
      next,
      successMessage: "You successfully left the common",
    }
  );
};
