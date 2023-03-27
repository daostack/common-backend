
import { add } from './add';
import { update, updateReserves } from './update';
import { get, getSubcommonByCircleId, getSubcommons } from './get';
import { search } from './search';
import { addBalance } from './addBalance';


export const commonsDb = {
    add,
    update,
    search,
    get,
    getSubcommonByCircleId,
    updateReserves,
    addBalance,
    getSubcommons
};
