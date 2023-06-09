import { COLLECTIONS, SUBCOLLECTIONS } from '../../../shared/enums';
import { CommonFeedObjectUserUnique } from '../../../shared/interfaces';
import { db } from '../../../util';


export const CommonFeedObjectUserUniqueSubcollection = (commonId: string) =>
    db.collection(COLLECTIONS.Commons).doc(commonId).collection(SUBCOLLECTIONS.CommonFeedObjectUserUnique)
        .withConverter<CommonFeedObjectUserUnique>({
            fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot<CommonFeedObjectUserUnique>): CommonFeedObjectUserUnique {
                return snapshot.data()
            },

            toFirestore(object): FirebaseFirestore.DocumentData {
                return object;
            }
        });