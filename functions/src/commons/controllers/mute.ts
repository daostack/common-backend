import { responseExecutor } from "../../util";
import { muteCommonValidationScheme } from "../../shared/schemas";
import { commonsServices } from "../services";
import { NextFunction, Request, Response } from "express";

export const mute = async (req: Request, res: Response, next: NextFunction) => {
  await responseExecutor(
    async () => {
      const validated = await muteCommonValidationScheme.validate({
        ...req.body,
        userId: req.user.uid,
      });

      return await commonsServices.mute(validated);
    },
    {
      req,
      res,
      next,
      successMessage: "You successfully muted the common",
    }
  );
};
