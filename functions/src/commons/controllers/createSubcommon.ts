import {
  responseExecutor,
  genericWhere,
  runManagerTransaction,
  DbOperationType,
} from "../../util";
import { createSubCommon } from "../../shared/schemas";
import { commonsServices } from "../services";
import { NextFunction, Request, Response } from "express";
import { commonsDb } from "../db/common";
import { CommonsCollection } from "../db/common/CommonsCollection";
import { Common } from "../../shared/interfaces";
import { CommonError, UnauthorizedError } from "../../util/errors";
import { governanceDb } from "../../governance/db";
import { validateGov } from "../business/validateGov";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { hasPermission } from "../../users/business";
import { ACTIONS } from "../../shared/enums";

export const createSubcommon = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      const payload = {
        ...req.body,
        userId: req.user.uid,
      };

      const validatedPayload = await createSubCommon.validate(payload);

      const {
        circleId,
        commonId,
        userId,
        notion: notionSettings,
      } = validatedPayload;

      const { governanceId } = validateGov(
        await commonsDb.get(commonId, true),
        true
      );

      const governance = await governanceDb.get({ governanceId }, true);

      const commonMember = await CommonMembersSubcollectionDb.get(
        { commonId, userId },
        true
      );

      hasPermission(
        {
          commonMember,
          circles: governance.circles,
          action: ACTIONS.CREATE_SUBCOMMON,
        },
        true
      );

      if (
        !Object.values(governance.circles).find(
          (circle) => circle.id === circleId
        )
      )
        throw new CommonError("Circle doesnt exist", { circleId, commonId });

      const existingCommon = await genericWhere<Common>(CommonsCollection, {
        directParent: { circleId, commonId },
      });

      if (existingCommon.length)
        throw new CommonError("Subcommon already exists", {
          circleId,
          existingCommonId: existingCommon[0].id,
        });

      const subcommon = await commonsServices.createSubcommon(validatedPayload);

      if (notionSettings) {
        await runManagerTransaction(async (manager) => {
          const dbConfig = {
            manager,
            type: DbOperationType.TransactionManager,
          } as const;
          await commonsServices.setupNotionIntegration(
            {
              commonId: subcommon.id,
              token: notionSettings.token,
              databaseId: notionSettings.databaseId,
            },
            dbConfig
          );
        });
      }

      return subcommon;
    },
    {
      req,
      res,
      next,
      successMessage: "SubCommon created successfully",
    }
  );
};
