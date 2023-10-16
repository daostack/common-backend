import { responseExecutor } from "../../util";
import { commonsServices } from "../services";
import { NextFunction, Request, Response } from "express";
import { CommonError, UnauthorizedError } from "../../util/errors";

export const setSupportersFlow = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      const authCode = "8c73smz";

      if (req.headers.authcode !== authCode)
        throw new CommonError("Unauthorized");

      const payload = {
        ...req.body,
        userId: req.user.uid,
      };

      return await commonsServices.setSupportersFlow(payload);
    },
    {
      req,
      res,
      next,
      successMessage: "Supporters flow saved successfully",
    }
  );
};
