import { responseExecutor } from "../../util/responseExecutor";
import { usersService } from "../services";
import { NextFunction, Request, Response } from "express";
import { object, string, boolean } from "yup";
import { commonFeedDb } from "../../commons/db/commonFeed";
import { isCommonMember } from "../../commons/business";
import { UnauthorizedError } from "../../util";

export const followFeedItemRequest = object({
  userId: string().required(),
  feedItemId: string().uuid().required(),
  commonId: string().uuid().required(),
  action: string().oneOf(["follow", "unfollow"]).required(),
  emailSubscribed: boolean().optional(),
  pushSubscribed: boolean().default(true).optional(),
});

export const followFeedItem = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();

      const { body } = req;

      const validated = await followFeedItemRequest.validate({
        ...body,
        userId: req.user.uid,
      });

      const { feedItemId, commonId, userId } = validated;

      await isCommonMember(commonId, userId, true);

      const {
        data: { type },
      } = await commonFeedDb.getByObjectId(feedItemId, commonId, true);

      return await usersService.followFeedItem({ ...validated, type });
    },
    {
      req,
      res,
      next,
      successMessage: "done!",
    }
  );
};
