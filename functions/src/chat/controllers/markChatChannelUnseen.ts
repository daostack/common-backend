import { string } from "yup";
import { responseExecutor } from "../../util";
import { chatService } from "../services";
import { NextFunction, Request, Response } from "express";
import { chatChannelDb } from "../db/chatChannel";
import { UnauthorizedError } from "../../util/errors";

export const markChatChannelUnseen = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      const user = req.user;
      if (!user) throw new UnauthorizedError();

      const chatChannelId = await string()
        .uuid()
        .required()
        .validate(req.params.channelId);

      const chatChannel = await chatChannelDb.get(chatChannelId, true);

      if (
        !chatChannel.participants.find(
          (participant) => participant === user.uid
        )
      ) {
        throw new UnauthorizedError(
          req,
          "You are not a participant of this chat channel"
        );
      }

      return await chatService.markChatChannelUnseen(chatChannelId, user.uid);
    },
    {
      req,
      res,
      next,
      successMessage: "Chat channel seen marked successfully",
    }
  );
};
