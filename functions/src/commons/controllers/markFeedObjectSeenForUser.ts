import { Request, Response, NextFunction } from "express";
import { markFeedObjectSeenForUser as markFeedObjectSeenForUserSchema } from "../../shared/schemas";
import { UnauthorizedError, responseExecutor } from "../../util";
import { commonsServices } from "../services";
import { getInboxCounter } from "../../users/business/getInboxCounter";
import { userDb } from "../../users/db";

export const markFeedObjectSeenForUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      const payload = {
        ...req.body,
        userId: req.user.uid,
      };

      const validatedPayload = await markFeedObjectSeenForUserSchema.validate(
        payload
      );

      const seen = await commonsServices.markFeedObjectSeenForUser(
        validatedPayload
      );

      await userDb.update(payload.userId, {
        inboxCounter: await getInboxCounter(payload.userId),
      });

      return seen;
    },
    {
      req,
      res,
      next,
      successMessage: "Seen marked",
    }
  );
};
