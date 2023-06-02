import { InferType, array, object, string } from 'yup';
import { responseExecutor } from '../../util';
import { chatService } from '../services'
import { NextFunction, Request, Response } from 'express';
import { chatChannelDb } from '../db/chatChannel';
import { UnauthorizedError } from '../../util/errors';
import { link } from '../../shared/schemas';
import { userDb } from '../../users/db';

export const sendChatMessageValidationSchema = object({
    chatChannelId: string().uuid().required(),
    text: string().required(),
    images: array().of(link.defined()).default([]),
    files: array().of(link.defined()).default([]),
    mentions: array().of(string().defined()).default([]),
    ownerId: string().required(),
    ownerName: string().required(),
    ownerAvatar: link.required(),
    parentId: string().uuid().optional(),
})

export type SendChatMessageValidated = InferType<typeof sendChatMessageValidationSchema>

export const sendChatMessage = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {

            const chatChannelId = await string().uuid().required().validate(req.params.channelId)

            const chatChannel = await chatChannelDb.get(chatChannelId, true);

            if (!chatChannel.participants.find((participant) => participant === req.user.uid)) {
                throw new UnauthorizedError(req, 'You are not a participant of this chat channel')
            }

            const user = await userDb.get(req.user.uid, true);

            const validated = await sendChatMessageValidationSchema.validate({
                ...req.body,
                chatChannelId,
                ownerId: user.uid,
                ownerName: user.displayName,
                ownerAvatar: {
                    title: 'avatar',
                    value: {
                        title: 'avatar',
                        value: user.photoURL,
                    },
                }
            })

            await Promise.all(validated.mentions.map(async (mention) => {
                await userDb.get(mention, true);
                if (!chatChannel.participants.find((participant) => participant === mention)) {
                    throw new UnauthorizedError(req, 'Mentioned a non participant of this chat channel')
                }
            }))

            return await chatService.sendChatMessage(validated);
        },
        {
            req,
            res,
            next,
            successMessage: 'Chat message sent successfully',
        }
    );
};
