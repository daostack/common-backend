import { string, object, array, InferType } from "yup";
import { responseExecutor } from "../../util";
import { chatService } from "../services";
import { NextFunction, Request, Response } from "express";
import { chatMessageDb } from "../db/chatMessage";
import { chatChannelDb } from "../db/chatChannel";
import { UnauthorizedError } from "../../util/errors";
import { file, link } from "../../shared/schemas";
import { userDb } from "../../users/db";

const updateChatMessageValidationSchema = object({
  text: string().optional(),
  images: array().of(link.defined()).optional(),
  files: array().of(file.defined()).optional(),
  mentions: array().of(string().defined()).optional(),
});

export type UpdateChatMessageValidated = InferType<
  typeof updateChatMessageValidationSchema
>;

export const updateChatMessage = async (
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

      const chatChannel = await chatChannelDb.get(
        chatMessage.chatChannelId,
        true
      );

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

      const validated = await updateChatMessageValidationSchema.validate({
        text: req.body?.text,
        images: req.body?.images,
        files: req.body?.files,
        mentions: req.body?.mentions,
      });

      if (validated.mentions) {
        await Promise.all(
          [...new Set(validated.mentions)].map(async (mention) => {
            await userDb.get(mention, true);
            if (
              !chatChannel.participants.find(
                (participant) => participant === mention
              )
            ) {
              throw new UnauthorizedError(
                req,
                "Mentioned a non participant of this chat channel"
              );
            }
          })
        );
      }

      return await chatService.updateChatMessage(validated, chatMessageId);
    },
    {
      req,
      res,
      next,
      successMessage: "Chat message updated successfully",
    }
  );
};
