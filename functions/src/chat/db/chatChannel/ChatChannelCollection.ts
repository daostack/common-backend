import { db } from '../../../util';
import { COLLECTIONS } from '../../../shared/enums/COLLECTIONS';
import { ChatChannel } from '../../../shared/interfaces/chat/ChatChannel';


export const ChatChannelCollection = db.collection(COLLECTIONS.ChatChannel)
    .withConverter<ChatChannel>({
        fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot<ChatChannel>): ChatChannel {
            return snapshot.data()
        },

        toFirestore(object): FirebaseFirestore.DocumentData {
            return object;
        }
    });