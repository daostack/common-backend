import { isNil } from 'lodash';
import { NotFoundError } from '../../../util/errors';
import { ChatMessageUserStatus } from '../../../shared/interfaces/chat/ChatMessageUserStatus';
import { db } from '../../../settings';
import { SUBCOLLECTIONS } from '../../../shared/enums/COLLECTIONS';


async function get(chatMessageId: string, throws: true): Promise<ChatMessageUserStatus | never>;
async function get(chatMessageId: string, throws: false): Promise<ChatMessageUserStatus | undefined>;
async function get(chatMessageId: string, throws: boolean) {
    if (isNil(chatMessageId)) return undefined;

    const chatMessage =
        (await db.collectionGroup(SUBCOLLECTIONS.ChatMessagesUserUnique)
            .where('chatMessageId', '==', chatMessageId)
            .get()).docs[0];

    if (throws === true) {
        if (chatMessage) return chatMessage.data() as ChatMessageUserStatus
        else throw new NotFoundError(chatMessageId, 'ChatMessageUserStatus');
    };

    return chatMessage?.data();
}


export { get }