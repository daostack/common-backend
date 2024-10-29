import { Request, Response, NextFunction } from "express";
import {
  DbOperationConfig,
  DbOperationType,
  responseExecutor,
  runManagerTransaction,
} from "../../../util";
import { createDiscussionDataValidationScheme } from "../../../shared/schemas";
import { createDiscussionService } from "../../services";
import { hasPermission } from "../../../users/business";
import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers";
import { ACTIONS } from "../../../shared/enums";
import { CommonError, UnauthorizedError } from "../../../util/errors";
import { governanceDb } from "../../../governance/db";
import { findGovCircleWithIndex } from "../../../util/helpers";
import { generateCirclesDataForCommonMember } from "../../../commons/business/generateCirclesDataForCommonMember";

export const successMessage = "Discussion created successfully";

export const createDiscussion = async (
  req: Request,
  res: Response,
  next: NextFunction
) =>
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      const validated = await createDiscussionDataValidationScheme.validate(
        {
          ...req.body,
          ownerId: req.user.uid,
        },
        { stripUnknown: true }
      );

      const commonMember = await CommonMembersSubcollectionDb.get(
        { userId: req.user.uid, commonId: validated.commonId },
        true
      );
      const governance = await governanceDb.get(
        { commonId: validated.commonId },
        true
      );

      hasPermission(
        {
          commonMember,
          circles: governance.circles,
          action: ACTIONS.CREATE_DISCUSSION,
        },
        true
      );

      const circlesData = generateCirclesDataForCommonMember(
        governance.circles,
        commonMember.circleIds
      );

      if (validated.circleVisibility?.length) {
        const commonMemberCircles = new Set([
          ...Object.values(circlesData.circles.map),
        ]);

        validated.circleVisibility.forEach((circleId) => {
          if (!commonMemberCircles.has(circleId))
            throw new CommonError(
              "Cannot set visibility to circle you are not a part of",
              { circleId }
            );

          findGovCircleWithIndex(governance.circles, circleId);
        });
      }

      return await runManagerTransaction(async (manager) => {
        const dbConfig: DbOperationConfig = {
          manager,
          type: DbOperationType.TransactionManager,
        };
        return createDiscussionService(validated, dbConfig);
      });
    },
    {
      req,
      res,
      next,
      successMessage,
    }
  );
