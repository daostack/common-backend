import { COLLECTIONS, SUBCOLLECTIONS } from '../../../shared/enums/COLLECTIONS';
import { CommonMember } from '../../../shared/interfaces/commons/CommonMember';
import { db } from '../../../util';
import { getCommonMemberTransactional, getCommonMembersTransactional, get, getMany } from './get'
import { updateCommonMemberTransactional, update } from './update'
import { deleteCommonMember } from './delete'
import { add } from './add'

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

export const CommonMembersSubcollectionDb = {
    add,
    get,
    getMany,
    update,
    delete: deleteCommonMember,
    transactional: {
        get: getCommonMemberTransactional,
        getMany: getCommonMembersTransactional,
        update: updateCommonMemberTransactional
    }
}