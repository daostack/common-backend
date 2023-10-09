import { InferType, array, object, string } from "yup";
import { responseExecutor } from "../../util";
import { chatService } from "../services";
import { NextFunction, Request, Response } from "express";
import { chatChannelDb } from "../db/chatChannel";
import { UnauthorizedError } from "../../util/errors";
import { userDb } from "../../users/db";

const updateChatChannelValidationSchema = object({
  name: string(),
  description: string(),
  participants: array().of(string().defined()),
});

export type UpdateChatChannelValidated = InferType<
  typeof updateChatChannelValidationSchema
>;

export const updateChatChannel = async (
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

      if (chatChannel.createdBy !== user.uid) {
        throw new UnauthorizedError(
          req,
          "You are not the owner of this chat channel"
        );
      }

      const validated = await updateChatChannelValidationSchema.validate({
        name: req.body?.name,
        description: req.body?.description,
        participants: new Set(req.body?.participants),
      });

      if (validated?.participants) {
        await Promise.all(
          validated.participants.map(async (participant) => {
            await userDb.get(participant, true);
          })
        );
      }

      return await chatService.updateChatChannel(validated, chatChannelId);
    },
    {
      req,
      res,
      next,
      successMessage: "Chat channel updated successfully",
    }
  );
};
