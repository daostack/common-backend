import { Request, Response, NextFunction } from "express";
import { responseExecutor } from "../../../util";
import { CommonError } from "../../../util/errors";
import { discussionDb } from "../../db";
import { updateDiscussionDataValidationScheme } from "../../../shared/schemas/updateDiscussion";
import { updateDiscussionService } from "../../../discussion/services/discussion/update";

export const successMessage = "Discussion updated successfully";

export const updateDiscussion = async (req: Request, res: Response, next: NextFunction) =>
  await responseExecutor(
    async () => {
      const validated = await updateDiscussionDataValidationScheme.validate(
        req.body,
      );

      const discussion = await discussionDb.getDiscussion(
        validated.discussionId,
        true
      );

      if (discussion.ownerId !== req.user.uid)
        throw new CommonError("Not discussion owner", {
          ownerId: req.user.uid,
          discussionId: validated.discussionId,
        });

      /** here, we limit updates to discussion properties. 
      Discussion visibility should be updated elsewhere. */ 
      return await updateDiscussionService(validated);
    },
    {
      req,
      res,
      next,
      successMessage
    }
  );
