import { responseExecutor } from "../../../util";
import { Request, Response, NextFunction } from "express";
import { UnauthorizedError } from "../../../util/errors";
import { deleteChatMessageReactionScheme } from "../../../shared/schemas";
import { chatService } from "../../services";

export const successMessage = "Removed reaction successfully";

export const deleteChatMessageReaction = async (
  req: Request,
  res: Response,
  next: NextFunction
) =>
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      const payload = await deleteChatMessageReactionScheme.validate(req.body);
      await chatService.deleteChatMessageReaction({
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
