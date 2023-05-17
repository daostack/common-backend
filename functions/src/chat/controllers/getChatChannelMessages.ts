import { number, string } from 'yup';
import { responseExecutor } from '../../util';
import { chatService } from '../services'
import { NextFunction, Request, Response } from 'express';
import { Timestamp } from 'firebase-admin/firestore';
import { ArgumentError } from '../../util/errors/ArgumentError';
import { chatChannelDb } from '../db/chatChannel';
import { UnauthorizedError } from '../../util/errors/UnauthorizedError';

export const getChatChannelMessages = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {
            const channelId = await string().uuid().required().validate(req.params?.channelId);

            const chatChannel = await chatChannelDb.get(channelId, true);

            if (!chatChannel.participants.find((participant) => participant === req.user.uid)) {
                throw new UnauthorizedError(req, 'You are not a participant of this chat channel')
            }

            const startAfter = await string().optional().validate(req.query?.startAfter);
            const limit = await number().optional().validate(req.query?.limit);

            let startAfterTimestamp;

            if (startAfter) {
                try {
                    const date = new Date(startAfter);
                    startAfterTimestamp = Timestamp.fromDate(date)
                } catch (err) {
                    throw new ArgumentError("startAfter")
                }
            }

            const data = await chatService.getChatChannelMessages(channelId, { startAfter: startAfterTimestamp, limit });

            return { data };
        },
        {
            req,
            res,
            next,
            successMessage: 'Chat channel messages fetched successfully',
        }
    );
};
