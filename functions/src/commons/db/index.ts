import { db } from '../../util';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { Common } from '../../shared/interfaces/commons/Common';

import { add, addCommonTransactional } from './add';
import { update, updateCommonTransactional } from './update';
import { get, getCommonTransactional } from './get';
import { deleteCommon } from './delete';
import { search } from './search';

export const CommonsCollection = db.collection(COLLECTIONS.Commons)
    .withConverter<Common>({
        fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot<Common>): Common {
            return snapshot.data()
        },

        toFirestore(object: Partial<Common>): FirebaseFirestore.DocumentData {
            return object;
        }
    });

export const commonsDb = {
    add,
    update,
    search,
    get,
    delete: deleteCommon,

    transactional: {
        update: updateCommonTransactional,
        add: addCommonTransactional,
        get: getCommonTransactional
    }
};
