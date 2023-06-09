
import { addUser } from './add';
import { getUser } from './get';
import { getUsers } from './getMany';
import { getUserByEmail } from './getByEmail';
import { updateUser } from './update';



export const userDb = {
  add: addUser,
  get: getUser,
  getMany: getUsers,
  getByEmail: getUserByEmail,
  update: updateUser,
};
