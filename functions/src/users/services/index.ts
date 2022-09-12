import { createUser } from './create';
import { updateUser } from './update';
import { markAsDeleted } from './markAsDeleted';

export const usersService = {
    create: createUser,
    update: updateUser,
    markAsDeleted,
};
