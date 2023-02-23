
import { add } from './add';
import { getByObjectId, get } from './get';
import { update } from './update';
import { deleteCommonFeedObject } from './delete';


export const commonFeedDb = {
    add,
    get,
    getByObjectId,
    update,
    delete: deleteCommonFeedObject
};
