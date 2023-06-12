import { string } from "yup";
import { responseExecutor } from "../../util";
import { chatService } from "../services";
import { NextFunction, Request, Response } from "express";
import { chatMessageDb } from "../db/chatMessage";
import { chatChannelDb } from "../db/chatChannel";
import { UnauthorizedError } from "../../util/errors";

export const markChatMessageSeen = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      const chatMessageId = await string()
        .uuid()
        .required()
        .validate(req.params.messageId);

      const chatMessage = await chatMessageDb.get(chatMessageId, true);

      const chatChannel = await chatChannelDb.get(
        chatMessage.chatChannelId,
        true
      );

      if (
        !chatChannel.participants.find(
          (participant) => participant === req.user.uid
        )
      ) {
        throw new UnauthorizedError(
          req,
          "You are not a participant of this chat channel"
        );
      }

      return await chatService.markChatMessageSeen(chatMessage, req.user.uid);
    },
    {
      req,
      res,
      next,
      successMessage: "Chat message seen marked successfully",
    }
  );
};
