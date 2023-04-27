import { COLLECTIONS, SUBCOLLECTIONS } from '../../../shared/enums/COLLECTIONS';
import { ChatMessage } from '../../../shared/interfaces/chat/ChatMessage';
import { db } from '../../../util';


export const ChatMessagesSubcollection = (chatChannelId: string) =>
    db.collection(COLLECTIONS.ChatChannel).doc(chatChannelId).collection(SUBCOLLECTIONS.ChatMessages)
        .withConverter<ChatMessage>({
            fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot<ChatMessage>): ChatMessage {
                return snapshot.data()
            },

            toFirestore(object): FirebaseFirestore.DocumentData {
                return object;
            }
        });