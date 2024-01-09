import { UnauthorizedError, responseExecutor } from "../../util";
import { unfollowCommonValidationScheme } from "../../shared/schemas";
import { commonsServices } from "../services";
import { NextFunction, Request, Response } from "express";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";

export const unfollow = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      const validated = await unfollowCommonValidationScheme.validate({
        ...req.body,
        userId: req.user.uid,
      });

      const { userId, commonId } = validated;

      const commonMember = await CommonMembersSubcollectionDb.get(
        { commonId, userId },
        true
      );

      if (!commonMember.isFollowing) {
        return;
      }

      return await commonsServices.unfollow({
        commonId,
        commonMember,
        followMethod: "action",
      });
    },
    {
      req,
      res,
      next,
      successMessage: "You successfully unfollowed the common",
    }
  );
};
