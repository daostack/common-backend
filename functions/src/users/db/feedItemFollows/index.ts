
import { add } from './add';
import { get } from './get';
import { update } from './update';
import { deleteFeedItemFollow } from './delete';


export const feedItemFollowsDb = {
    add,
    get,
    update,
    delete: deleteFeedItemFollow
};
