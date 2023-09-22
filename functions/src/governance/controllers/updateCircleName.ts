import {
  CommonError,
  findGovCircleWithIndex,
  responseExecutor,
} from "../../util";
import { NextFunction, Request, Response } from "express";
import { array, object, string } from "yup";
import { governanceDb } from "../db";
import { isCommonMember } from "../../commons/business";
import { isNil } from "lodash";
import { UpdatableExistingGovernanceFields } from "../db/update";
import { Circle } from "../../shared/interfaces";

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

      const governanceUpdate: UpdatableExistingGovernanceFields = {
        circles: {},
      };

      for (const change of changes) {
        const { circleIndex } = findGovCircleWithIndex(
          currentGovernance.circles,
          change.circleId
        );

        if (isNil(currentGovernance?.circles?.[circleIndex])) {
          throw new CommonError("Circle not found", {
            circleId: change.circleId,
            commonId,
          });
        } else {
          if (governanceUpdate.circles) {
            governanceUpdate.circles[circleIndex] = {
              ...currentGovernance.circles[circleIndex],
              name: change.newName,
            } as Circle;
          }
        }
      }

      return await governanceDb.update(currentGovernance.id, governanceUpdate);
    },
    {
      req,
      res,
      next,
      successMessage: "Circle name updated successfully",
    }
  );
};
