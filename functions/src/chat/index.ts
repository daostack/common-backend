import * as functions from 'firebase-functions';
import { RUNTIME_OPTIONS } from '../shared/configs/RUNTIME_OPTIONS';
import { commonApp } from '../util';

import triggers from './triggers';

import { commonRouter } from '../util';
import {
    sendChatMessage,
    updateChatMessage,
    createChatChannel,
    updateChatChannel,
    getChatChannel,
    getChatChannelMessages,
    markChatMessageSeen,
    getDmUsers
} from './controllers';

const chatRouter = commonRouter();

chatRouter.get('/users', getDmUsers);

chatRouter.post('/channel', createChatChannel);

chatRouter.patch('/channel/:channelId', updateChatChannel);

chatRouter.get('/channel/:channelId', getChatChannel);

chatRouter.post('/:channelId/message', sendChatMessage);

chatRouter.patch('/message/:messageId', updateChatMessage);

chatRouter.get('/channel/:channelId/messages', getChatChannelMessages);

chatRouter.post('message/:messageId/seen', markChatMessageSeen);

export const chatApp = functions
    .runWith({ ...RUNTIME_OPTIONS })
    .https.onRequest(commonApp(chatRouter));

export const chatTriggers = triggers;
