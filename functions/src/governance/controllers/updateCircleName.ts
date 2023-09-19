import {
  CommonError,
  findGovCircleWithIndex,
  responseExecutor,
} from "../../util";
import { governanceService } from "../services";
import { NextFunction, Request, Response } from "express";
import { array, object, string } from "yup";
import { governanceDb } from "../db";
import { validatedAnEditGovernance } from "../business/validatedAnCreateGovernance";
import { isCommonMember } from "../../commons/business";
import { isNil } from "lodash";

export const updateCircleName = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      const { user, body } = req;

      const { commonId, changes, userId } = object({
        commonId: string().required(),
        userId: string().required(),
        changes: array()
          .of(
            object({
              circleId: string().required(),
              newName: string().required(),
            })
          )
          .required(),
      }).validateSync({
        commonId: body?.commonId,
        userId: user?.uid,
        changes: body?.changes,
      });

      await isCommonMember(commonId, userId, true);

      const currentGovernance = await governanceDb.get({ commonId }, true);

      const templateRules = currentGovernance.unstructuredRules || [];

      for (const change of changes) {
        const { circleIndex } = findGovCircleWithIndex(
          currentGovernance.circles,
          change.circleId
        );
        if (!isNil(currentGovernance?.circles?.[circleIndex])) {
          currentGovernance.circles[circleIndex]!.name = change.newName;
        } else {
          throw new CommonError("Circle not found", {
            circleId: change.circleId,
            commonId,
          });
        }
      }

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
      successMessage: "Circle name updated successfully",
    }
  );
};
