import { responseExecutor } from "../../util/responseExecutor";
import { NextFunction, Request, Response } from "express";
import { UnauthorizedError } from "../../util";
import { getAuth } from "firebase-admin/auth";

export const getCustomToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      const token = await getAuth().createCustomToken(req.user.uid);
      return { token };
    },
    {
      req,
      res,
      next,
      successMessage: "Token obtained successfully",
    }
  );
};
