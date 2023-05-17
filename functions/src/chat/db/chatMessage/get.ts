import { isNil } from 'lodash';
import { ChatMessage } from '../../../shared/interfaces/chat/ChatMessage';
import { NotFoundError } from '../../../util/errors';
import { db } from '../../../settings';
import { SUBCOLLECTIONS } from '../../../shared/enums/COLLECTIONS';


async function get(chatMessageId: string, throws: true): Promise<ChatMessage | never>;
async function get(chatMessageId: string, throws: false): Promise<ChatMessage | undefined>;
async function get(chatMessageId: string, throws: boolean) {
    if (isNil(chatMessageId)) return undefined;

    const chatMessage =
        (await db.collectionGroup(SUBCOLLECTIONS.ChatMessages)
            .where('id', '==', chatMessageId)
            .get()).docs[0];

    if (throws === true) {
        if (chatMessage) return chatMessage.data() as ChatMessage
        else throw new NotFoundError(chatMessageId, 'ChatMessage');
    };

    return chatMessage?.data();
}


export { get }