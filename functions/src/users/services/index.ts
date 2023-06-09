import { createUser } from './create';
import { updateUser } from './update';
import { markAsDeleted } from './markAsDeleted';
import { followFeedItem } from './followFeedItem';
import { getInbox } from './getInbox';

export const usersService = {
    create: createUser,
    update: updateUser,
    markAsDeleted,
    followFeedItem,
    getInbox,
};
