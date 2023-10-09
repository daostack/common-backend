import { responseExecutor } from "../../util";
import { governanceService } from "../services";
import { NextFunction, Request, Response } from "express";
import { string } from "yup";
import { governanceDb } from "../db";
import { validatedAnEditGovernance } from "../business/validatedAnCreateGovernance";
import { userDb } from "../../users/db";
import { USER_ROLES } from "../../shared/enums";
import { UnauthorizedError } from "../../util/errors";

export const update = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      const userId = req.user.uid;
      const { roles } = await userDb.get(userId, true);
      const isAdmin = (roles || []).some((role) => role === USER_ROLES.ADMIN);
      if (!isAdmin) throw new UnauthorizedError();

      const commonId = await string()
        .uuid()
        .required()
        .validate(req.body?.id);
      const currentGovernance = await governanceDb.get({ commonId }, true);

      const templateRules = currentGovernance.unstructuredRules || [];
      const { actions, circles, proposals } = await validatedAnEditGovernance(
        commonId,
        req.body?.governance,
        templateRules
      );

      return governanceService.update(
        { actions, circles, proposals },
        currentGovernance.id,
        userId
      );
    },
    {
      req,
      res,
      next,
      successMessage: "Actions updated successfully",
    }
  );
};
