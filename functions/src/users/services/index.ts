import { createUser } from './create';
import { updateUser } from './update';
import { markAsDeleted } from './markAsDeleted';
import { followFeedItem } from './followFeedItem';

export const usersService = {
    create: createUser,
    update: updateUser,
    markAsDeleted,
    followFeedItem
};
