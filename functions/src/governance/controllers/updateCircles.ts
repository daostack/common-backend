import { UnauthorizedError, responseExecutor } from "../../util";
import { NextFunction, Request, Response } from "express";
import { USER_ROLES } from "../../shared/enums";
import {
  updateCirclesPayloadSchema,
  updateCirclesService,
} from "../services/updateCircles";

export const updateCircles = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      const isAdmin = (req.user.roles || []).some(
        (role) => role === USER_ROLES.ADMIN
      );
      if (!isAdmin) throw new UnauthorizedError();

      const payload = await updateCirclesPayloadSchema.validate(req.body?.id);
      return updateCirclesService(payload, req.user.uid);
    },
    {
      req,
      res,
      next,
      successMessage: "Circles updated successfully",
    }
  );
};
