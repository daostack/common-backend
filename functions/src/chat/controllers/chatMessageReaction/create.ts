import { responseExecutor } from "../../../util";
import { Request, Response, NextFunction } from "express";
import { createChatMessageReactionScheme } from "../../../shared/schemas";
import { UnauthorizedError } from "../../../util/errors";
import { chatService } from "../../services";

export const successMessage = "Reacted successfully";

export const createChatMessageReaction = async (
  req: Request,
  res: Response,
  next: NextFunction
) =>
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      const payload = await createChatMessageReactionScheme.validate(req.body);
      await chatService.createChatMessageReaction({
        channelId: payload.chatChannelId,
        messageId: payload.chatMessageId,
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
