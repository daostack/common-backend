
import { add, addCommonTransactional } from './add';
import { list } from './list';
import { update, updateCommonTransactional } from './update';
import { get, getCommonTransactional, getSubcommonByCircleId } from './get';
import { search } from './search';


export const commonsDb = {
    add,
    list,
    update,
    search,
    get,
    getSubcommonByCircleId,

    transactional: {
        update: updateCommonTransactional,
        add: addCommonTransactional,
        get: getCommonTransactional
    }
};
