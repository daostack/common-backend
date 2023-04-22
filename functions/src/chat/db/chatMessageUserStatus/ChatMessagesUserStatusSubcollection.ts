import { COLLECTIONS, SUBCOLLECTIONS } from '../../../shared/enums/COLLECTIONS';
import { ChatMessageUserStatus } from '../../../shared/interfaces/chat/ChatMessageUserStatus';
import { db } from '../../../util';


export const ChatMessagesUserStatusSubcollection = (chatChannelId: string, chatMessageId: string) =>
    db.collection(COLLECTIONS.ChatChannel).doc(chatChannelId)
        .collection(SUBCOLLECTIONS.ChatMessages).doc(chatMessageId)
        .collection(SUBCOLLECTIONS.ChatMessagesUserUnique)
        .withConverter<ChatMessageUserStatus>({
            fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot<ChatMessageUserStatus>): ChatMessageUserStatus {
                return snapshot.data()
            },

            toFirestore(object): FirebaseFirestore.DocumentData {
                return object;
            }
        });