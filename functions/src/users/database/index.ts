/*global FirebaseFirestore*/
import { db } from "../../util";
import { COLLECTIONS } from "../../shared/enums/COLLECTIONS";

import { addUser } from "./addUser";
import { getUser } from "./getUser";
import { getUsers } from "./getUsers";
import { getUserByEmail } from "./getUserByEmail";
import { updateUser } from "./updateUser";
import { deleteUser } from "./deleteUser";
import { IUser } from "../../shared/interfaces/IUser";

export const UserCollection = db
  .collection(COLLECTIONS.Users)
  .withConverter<IUser>({
    fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): IUser {
      return snapshot.data() as IUser;
    },
    toFirestore(
      object: IUser | Partial<IUser>
    ): FirebaseFirestore.DocumentData {
      return object;
    },
  });

export const userDb = {
  add: addUser,
  get: getUser,
  getMany: getUsers,
  getByEmail: getUserByEmail,
  update: updateUser,
  delete: deleteUser,
};
