import { COLLECTIONS, SUBCOLLECTIONS } from '../../../shared/enums';
import { ChatMessage } from '../../../shared/interfaces';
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