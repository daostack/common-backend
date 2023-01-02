import { COLLECTIONS, SUBCOLLECTIONS } from '../../../shared/enums/COLLECTIONS';
import { CommonFeedObject } from '../../../shared/interfaces/commons/CommonFeedObject';
import { db } from '../../../util';


export const CommonMembersSubcollection = (commonId: string) =>
    db.collection(COLLECTIONS.Commons).doc(commonId).collection(SUBCOLLECTIONS.CommonFeed)
        .withConverter<CommonFeedObject>({
            fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot<CommonFeedObject>): CommonFeedObject {
                return snapshot.data()
            },

            toFirestore(object): FirebaseFirestore.DocumentData {
                return object;
            }
        });