import { Request, Response, NextFunction } from "express";
import { responseExecutor } from "../../../util";
import { updateDiscussionVisibilityValidationScheme } from "../../../shared/schemas";
import { updateVisibilityService } from "../../services";
import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers";
import { CommonError, UnauthorizedError } from "../../../util/errors";
import { governanceDb } from "../../../governance/db";
import { findGovCircleWithIndex } from "../../../util/helpers";
import { discussionDb } from "../../db";
import { generateCirclesDataForCommonMember } from "../../../commons/business/generateCirclesDataForCommonMember";

export const updateVisibility = async (
  req: Request,
  res: Response,
  next: NextFunction
) =>
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      const validated =
        await updateDiscussionVisibilityValidationScheme.validate({
          ...req.body,
          ownerId: req.user.uid,
        });

      const discussion = await discussionDb.getDiscussion(
        validated.discussionId,
        true
      );

      const commonMember = await CommonMembersSubcollectionDb.get(
        { userId: req.user.uid, commonId: discussion.commonId },
        true
      );

      if (discussion.ownerId !== validated.ownerId)
        throw new CommonError("Not discussion owner", {
          ownerId: validated.ownerId,
          discussionId: validated.discussionId,
        });

      const governance = await governanceDb.get(
        { commonId: discussion.commonId },
        true
      );

      const circlesData = generateCirclesDataForCommonMember(
        governance.circles,
        commonMember.circleIds
      );

      if (validated.circleVisibility.length) {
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

      return await updateVisibilityService({
        ...validated,
        commonId: discussion.commonId,
      });
    },
    {
      req,
      res,
      next,
      successMessage: "Discussion created successfully",
    }
  );
