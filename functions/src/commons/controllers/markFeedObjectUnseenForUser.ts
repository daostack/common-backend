import { Request, Response, NextFunction } from "express";
import { markFeedObjectUnseenForUser as markFeedObjectUnseenForUserSchema } from "../../shared/schemas";
import { responseExecutor } from "../../util";
import { commonsServices } from "../services";

export const markFeedObjectUnseenForUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      const payload = {
        ...req.body,
        userId: req.user.uid,
      };

      const validatedPayload = await markFeedObjectUnseenForUserSchema.validate(
        payload
      );

      await commonsServices.markFeedObjectUnseenForUser(validatedPayload);
    },
    {
      req,
      res,
      next,
      successMessage: "Unseen marked",
    }
  );
};
