import { responseExecutor } from "../../../util";
import { Request, Response, NextFunction } from "express";
import { deleteDiscussionMessageReactionScheme } from "../../../shared/schemas";
import { deleteDiscussionMessageReactionService } from "../../services";
import { UnauthorizedError } from "../../../util/errors";

export const successMessage = "Removed reaction successfully";

export const deleteDiscussionMessageReaction = async (
  req: Request,
  res: Response,
  next: NextFunction
) =>
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      const payload = await deleteDiscussionMessageReactionScheme.validate(
        req.body
      );
      await deleteDiscussionMessageReactionService({
        messageId: payload.discussionMessageId,
        emoji: payload.emoji,
        userId: req.user.uid,
      });
    },
    {
      req,
      res,
      next,
      successMessage,
    }
  );
