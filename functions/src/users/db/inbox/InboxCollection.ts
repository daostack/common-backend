import { db } from '../../../util';
import { COLLECTIONS, SUBCOLLECTIONS } from '../../../shared/enums';
import { InboxItem } from '../../../shared/interfaces';

/**
 * Collection acts as a join for other collections that need to be displayed in the inbox
 * @param userId 
 */
export const InboxItemsSubcollection = (userId: string) =>
    db.collection(COLLECTIONS.Users).doc(userId).collection(SUBCOLLECTIONS.Inbox)
        .withConverter<InboxItem>({
            fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot<InboxItem>): InboxItem {
                return snapshot.data()
            },

            toFirestore(object): FirebaseFirestore.DocumentData {
                return object;
            }
        });