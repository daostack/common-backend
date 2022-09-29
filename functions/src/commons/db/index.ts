
import { add, addCommonTransactional } from './add';
import { update, updateCommonTransactional } from './update';
import { get, getCommonTransactional } from './get';
import { search } from './search';


export const commonsDb = {
    add,
    update,
    search,
    get,

    transactional: {
        update: updateCommonTransactional,
        add: addCommonTransactional,
        get: getCommonTransactional
    }
};
