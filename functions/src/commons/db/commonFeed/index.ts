
import { add } from './add';
import { getByObjectId, get, unsafe_getByObjectId } from './get';
import { update } from './update';
import { deleteCommonFeedObject } from './delete';


export const commonFeedDb = {
    add,
    get,
    getByObjectId,
    unsafe_getByObjectId,
    update,
    delete: deleteCommonFeedObject
};
