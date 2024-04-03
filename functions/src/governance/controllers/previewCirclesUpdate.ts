import { UnauthorizedError, responseExecutor } from "../../util";
import { NextFunction, Request, Response } from "express";
import { USER_ROLES } from "../../shared/enums";
import {
  previewCirclesUpdatePayloadSchema,
  previewCirclesUpdateService,
} from "../services/previewCirclesUpdate";

export const previewCirclesUpdate = async (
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

      const payload = await previewCirclesUpdatePayloadSchema.validate(
        req.body
      );
      return previewCirclesUpdateService(payload);
    },
    {
      req,
      res,
      next,
      successMessage: "",
    }
  );
};
