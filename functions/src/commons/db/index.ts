import { db } from '../../util';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { Common } from '../../shared/interfaces/commons/Common';

import { add } from './add';
import { update } from './update';
import { get } from './get';
import { getMany } from './getMany';
import { deleteCommon } from './delete';
import { search } from './search';

export const CommonsCollection = db.collection(COLLECTIONS.Commons)
    .withConverter<Omit<Common, 'id'>>({
        fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot<Common>): Common {
            return { ...snapshot.data(), id: snapshot.id };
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
    getMany,
    delete: deleteCommon,
};
