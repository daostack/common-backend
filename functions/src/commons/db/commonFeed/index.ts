
import { add } from './add';
import { get } from './get';
import { update } from './update';
import { deleteCommonFeedObject } from './delete';


export const commonFeedDb = {
    add,
    get,
    update,
    delete: deleteCommonFeedObject
};
