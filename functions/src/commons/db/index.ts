import { db } from '../../util';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { ICommon } from '../../shared/interfaces/ICommon';
import { firestoreConverterOptions } from '../../shared/configs/firestoreConverterOptions';

import { add } from './add';
import { update } from './update';
import { get } from './get';
import { getMany } from './getMany';
import { deleteCommon } from './delete';
import { search } from './search';

export const CommonsCollection = db
                                .collection(COLLECTIONS.Commons)
                                .withConverter(firestoreConverterOptions<ICommon>());

export const commonsDb = {
    add,
    update,
    search,
    get,
    getMany,
    delete: deleteCommon,
};
