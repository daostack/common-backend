import { InferType, array, object, string } from 'yup';
import { CommonError, responseExecutor } from '../../util';
import { chatService } from '../services'
import { NextFunction, Request, Response } from 'express';

export const createChatChannelValidationSchema = object({
    userId: string().required(),
    name: string().default(''),
    description: string().default(''),
    participants: array().of(string().defined()).default([]),
})

export type CreateChatChannelValidated = InferType<typeof createChatChannelValidationSchema>;

export const createChatChannel = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {

            const userId = req.user.uid;
            const { name, description, participants } = req.body;

            if (participants.length === 0) throw new CommonError('Participants must be at least 1');

            const validated = await createChatChannelValidationSchema.validate({
                userId,
                name,
                description,
                participants: [...new Set([...participants, userId])],
            });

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
