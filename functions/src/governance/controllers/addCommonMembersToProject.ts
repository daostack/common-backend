import { NextFunction, Request, Response } from "express";
import {
  DbOperationConfig,
  DbOperationType,
  responseExecutor,
  runManagerTransaction,
} from "../../util";
import { governanceDb } from "../db";
import { commonsDb } from "../../commons/db/common";
import { array, object, string } from "yup";
import { findGovCircleWithIndex } from "../../util/helpers";
import { CIRCLE_TYPES } from "../../shared/interfaces";
import { isCommonMember } from "../../commons/business";
import { CommonError, UnauthorizedError } from "../../util/errors";
import { assignCircleToMemberAction } from "../../proposals/business";

export const addCommonMembersToProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) =>
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      const { parentCommonId, projectCircleId, userId, commonMembersIds } =
        await object({
          parentCommonId: string().required(),
          projectCircleId: string().required(),
          userId: string().required(),
          commonMembersIds: array().of(string().required()).min(1).required(),
        })
          .noUnknown()
          .validate({
            ...req.body,
            userId: req.user.uid,
          });

      const common = await commonsDb.get(parentCommonId, true);

      const governance = await governanceDb.get({ commonId: common.id }, true);

      const projectCircle = findGovCircleWithIndex(
        governance.circles,
        projectCircleId
      );

      if (projectCircle.circle.type !== CIRCLE_TYPES.project)
        throw new CommonError("circle is not a project circle", {
          circleId: projectCircleId,
        });

      const projectSubcommon = await commonsDb.getSubcommonByCircleId(
        parentCommonId,
        projectCircleId,
        true
      );

      const commonMembersToAddSet = [...new Set([...commonMembersIds])];

      if (projectSubcommon.founderId !== userId)
        throw new CommonError(
          "not founder of project subcommon, cant add members",
          {
            userId,
            projectSubcommonId: projectSubcommon.id,
          }
        );

      await Promise.all(
        commonMembersToAddSet.map(async (commonMemberId) => {
          await isCommonMember(parentCommonId, commonMemberId, true);
        })
      );

      await runManagerTransaction(async (manager) => {
        const dbConfig: DbOperationConfig = {
          type: DbOperationType.TransactionManager,
          manager,
        };
        await Promise.all(
          commonMembersToAddSet.map(async (commonMemberId) => {
            if (
              !(await isCommonMember(
                projectSubcommon.id,
                commonMemberId,
                false
              ))
            ) {
              await assignCircleToMemberAction(
                {
                  commonId: common.id,
                  userId: commonMemberId,
                  circleId: projectCircleId,
                },
                dbConfig
              );
            }
          })
        );
      });

      return true;
    },
    {
      req,
      res,
      next,
      successMessage: `Added common members to project`,
    }
  );
