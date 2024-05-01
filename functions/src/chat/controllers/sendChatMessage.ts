import { InferType, array, boolean, number, object, string } from "yup";
import { responseExecutor } from "../../util";
import { chatService } from "../services";
import { NextFunction, Request, Response } from "express";
import { chatChannelDb } from "../db/chatChannel";
import { UnauthorizedError } from "../../util/errors";
import { Link, link, file } from "../../shared/schemas";
import { userDb } from "../../users/db";
import { v4 } from "uuid";
import { chatMessageDb } from "../db/chatMessage";
import { getUserDisplayName } from "../../util/user";

export const sendChatMessageValidationSchema = object({
  chatChannelId: string().uuid().required(),
  text: string()
    .when(["images", "files"], {
      is: (images?: Link[], files?: []) =>
        [...(images || []), ...(files || [])].length === 0,
      then: (string) => string.required(),
    })
    .default(""),
  images: array(link).default([]),
  files: array().of(file).default([]),
  mentions: array().of(string().defined()).default([]),
  ownerId: string().required(),
  ownerName: string().required(),
  ownerAvatar: link.required(),
  parentId: string().uuid().optional(),
  id: string().uuid().required(),
  linkPreviews: array(
    object({
      hidden: boolean().optional(),
      title: string().optional(),
      description: string().optional(),
      image: object({
        height: number().optional(),
        type: string().optional(),
        url: string().required(),
        width: number().optional(),
        alt: string().optional(),
      }).optional(),
      url: string().required(),
    })
  )
    .optional()
    .default(undefined),
});

export type SendChatMessageValidated = InferType<
  typeof sendChatMessageValidationSchema
>;

export const sendChatMessage = async (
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

      const ownerAvatar: SendChatMessageValidated["ownerAvatar"] = {
        title: "avatar",
        value: user.photoURL,
      };

      const validated = await sendChatMessageValidationSchema.validate({
        ...req.body,
        chatChannelId,
        ownerId: user.uid,
        ownerName: getUserDisplayName(user),
        ownerAvatar,
        id: req.body.id ?? v4(),
      });

      if (await chatMessageDb.get(validated.id, false)) {
        throw new UnauthorizedError(
          req,
          "Chat message with this id already exists"
        );
      }

      await Promise.all(
        validated.mentions.map(async (mention) => {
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

      return await chatService.sendChatMessage(validated);
    },
    {
      req,
      res,
      next,
      successMessage: "Chat message sent successfully",
    }
  );
};
