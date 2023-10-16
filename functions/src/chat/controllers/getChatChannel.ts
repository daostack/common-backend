import { responseExecutor } from "../../util";
import { NextFunction, Request, Response } from "express";
import { UnauthorizedError } from "../../util/errors";
import { chatChannelDb } from "../db/chatChannel";
import { string } from "yup";

export const getChatChannel = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();

      const userId = req.user.uid;

      const channelId = await string()
        .uuid()
        .required()
        .validate(req.params?.channelId);

      const chatChannel = await chatChannelDb.get(channelId, true);

      if (
        !chatChannel.participants.find((participant) => participant === userId)
      ) {
        throw new UnauthorizedError(
          req,
          "You are not a participant of this chat channel"
        );
      }

      return chatChannel;
    },
    {
      req,
      res,
      next,
      successMessage: "Chat channel fetched successfully",
    }
  );
};
