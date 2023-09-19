import { UnauthorizedError, responseExecutor } from "../../util";
import { commonsServices } from "../services";
import { NextFunction, Request, Response } from "express";
import { string } from "yup";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";

export const acceptRules = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      const commonId = await string()
        .uuid()
        .required()
        .validate(req.body?.commonId);

      const member = await CommonMembersSubcollectionDb.get(
        { userId: req.user.uid, commonId },
        true
      );

      return await commonsServices.acceptRules(member.id, commonId);
    },
    {
      req,
      res,
      next,
      successMessage: "Common rules accepted successfully",
    }
  );
};
