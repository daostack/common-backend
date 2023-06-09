import { COLLECTIONS, SUBCOLLECTIONS } from '../../../shared/enums';
import { CommonMember } from '../../../shared/interfaces';
import { db } from '../../../util';


export const CommonMembersSubcollection = (commonId: string) =>
    db.collection(COLLECTIONS.Commons).doc(commonId).collection(SUBCOLLECTIONS.Members)
        .withConverter<CommonMember>({
            fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot<CommonMember>): CommonMember {
                return snapshot.data()
            },

            toFirestore(object): FirebaseFirestore.DocumentData {
                return object;
            }
        });