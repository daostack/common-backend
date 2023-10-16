import { string } from "yup";
import { responseExecutor } from "../../util";
import { chatService } from "../services";
import { NextFunction, Request, Response } from "express";
import { UnauthorizedError } from "../../util/errors";
import { chatMessageDb } from "../db/chatMessage";

export const deleteChatMessage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      const user = req.user;
      if (!user) throw new UnauthorizedError();

      const chatMessageId = await string()
        .uuid()
        .required()
        .validate(req.params.messageId);

      const chatMessage = await chatMessageDb.get(chatMessageId, true);

      if (chatMessage.ownerId !== user.uid) {
        throw new UnauthorizedError(
          req,
          "You are not the owner of this chat message"
        );
      }

      return await chatService.deleteChatMessage(chatMessageId);
    },
    {
      req,
      res,
      next,
      successMessage: "Chat message deleted successfully",
    }
  );
};
