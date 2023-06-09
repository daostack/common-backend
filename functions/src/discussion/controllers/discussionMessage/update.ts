import { responseExecutor } from "../../../util";
import { Request, Response, NextFunction } from "express";
import { updateDiscussionMessageDataValidationScheme } from "../../../shared/schemas";
import { discussionMessageDb } from "../../db";
import { updateDiscussionMessageService } from "../../services";

export const successMessage = "Discussion Message updated successfully";

export const updateDiscussionMessage = async (
  req: Request,
  res: Response,
  next: NextFunction
) =>
  await responseExecutor(
    async () => {
      const validatedPayload =
        await updateDiscussionMessageDataValidationScheme.validate(req.body);

      const { commonId, discussionId } =
        await discussionMessageDb.getDiscussionMessage(
          validatedPayload.discussionMessageId,
          true
        );

      return await updateDiscussionMessageService(
        validatedPayload,
        discussionId,
        commonId
      );
    },
    {
      req,
      res,
      next,
      successMessage,
    }
  );
