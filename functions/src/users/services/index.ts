import { createUser } from './createUser';
import { updateUser } from './updateUser';
import { deleteUser } from './deleteUser';

export const usersService = {
    create: createUser,
    update: updateUser,
    delete: deleteUser,
};
