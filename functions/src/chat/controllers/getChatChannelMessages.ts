import { number, string } from "yup";
import { responseExecutor } from "../../util";
import { chatService } from "../services";
import { NextFunction, Request, Response } from "express";
import { Timestamp } from "firebase-admin/firestore";
import { ArgumentError, UnauthorizedError } from "../../util/errors";
import { chatChannelDb } from "../db/chatChannel";
import { isNil } from "lodash";

export const getChatChannelMessages = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      const user = req.user;
      if (!user) throw new UnauthorizedError();

      const channelId = await string()
        .uuid()
        .required()
        .validate(req.params?.channelId);

      const chatChannel = await chatChannelDb.get(channelId, true);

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

      const startAfter = await string()
        .optional()
        .validate(req.query?.startAfter);
      const limit = await number()
        .optional()
        .validate(req.query?.limit);

      if (!isNil(limit) && (limit > 100 || limit < 1)) {
        throw new ArgumentError("limit");
      }

      let startAfterTimestamp;

      if (startAfter) {
        try {
          const date = new Date(startAfter);
          startAfterTimestamp = Timestamp.fromDate(date);
        } catch (err) {
          throw new ArgumentError("startAfter");
        }
      }

      const data = await chatService.getChatChannelMessages(channelId, {
        startAfter: startAfterTimestamp,
        limit,
      });

      return { data };
    },
    {
      req,
      res,
      next,
      successMessage: "Chat channel messages fetched successfully",
    }
  );
};
