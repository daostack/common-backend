import { InferType, array, object, string } from 'yup';
import { responseExecutor } from '../../util';
import { chatService } from '../services'
import { NextFunction, Request, Response } from 'express';
import { userDb } from '../../users/db';

export const createChatChannelValidationSchema = object({
    userId: string().required(),
    name: string().required(),
    description: string().required(),
    participants: array().of(string().defined()).default([]),
})

export type CreateChatChannelValidated = InferType<typeof createChatChannelValidationSchema>;

export const createChatChannel = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {

            const userId = req.user.uid;
            const { name, description, participants } = req.body;

            const validated = await createChatChannelValidationSchema.validate({
                userId,
                name,
                description,
                participants: new Set([...participants, userId]),
            });

            await Promise.all(validated.participants.map(async (participant) => {
                await userDb.get(participant, true)
            }))

            return await chatService.createChatChannel(validated);
        },
        {
            req,
            res,
            next,
            successMessage: 'Chat channel created successfully',
        }
    );
};
