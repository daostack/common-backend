import { COLLECTIONS, SUBCOLLECTIONS } from '../../../shared/enums/COLLECTIONS';
import { CommonMember } from '../../../shared/interfaces/commons/CommonMember';
import { db } from '../../../util';


export const CommonMembersSubcollection = (commonId: string) =>
    db.collection(COLLECTIONS.Commons).doc(commonId).collection(SUBCOLLECTIONS.Members)
        .withConverter<CommonMember>({
            fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot<CommonMember>): CommonMember {
                return snapshot.data()
            },

            toFirestore(object: Partial<CommonMember>): FirebaseFirestore.DocumentData {
                return object;
            }
        });