import { responseExecutor } from "../../../util";
import { Request, Response, NextFunction } from "express";
import { createDiscussionMessageReactionScheme } from "../../../shared/schemas";
import { createDiscussionMessageReactionService } from "../../services";
import { UnauthorizedError } from "../../../util/errors";

export const successMessage = "Reacted successfully";

export const createDiscussionMessageReaction = async (
  req: Request,
  res: Response,
  next: NextFunction
) =>
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      const payload = await createDiscussionMessageReactionScheme.validate(
        req.body
      );
      await createDiscussionMessageReactionService({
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
