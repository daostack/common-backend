import { COLLECTIONS, SUBCOLLECTIONS } from '../../../shared/enums/COLLECTIONS';
import { FeedItemFollow } from '../../../shared/interfaces/user/FeedItemFollow';
import { db } from '../../../util';


export const FeedItemFollowsSubcollection = (commonId: string) =>
    db.collection(COLLECTIONS.Commons).doc(commonId).collection(SUBCOLLECTIONS.FeedItemFollows)
        .withConverter<FeedItemFollow>({
            fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot<FeedItemFollow>): FeedItemFollow {
                return snapshot.data()
            },

            toFirestore(object): FirebaseFirestore.DocumentData {
                return object;
            }
        });