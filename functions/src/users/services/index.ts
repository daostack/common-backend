import { createUser } from './create';
import { updateUser } from './update';
import { deleteUser } from './delete';

export const usersService = {
    create: createUser,
    update: updateUser,
    delete: deleteUser,
};
