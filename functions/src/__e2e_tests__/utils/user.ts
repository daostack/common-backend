import { CreateUser } from "../../shared/schemas/createUser";
import { User } from "../../shared/interfaces";

import { HttpConnector } from "../http.connector";

export const createUser = async (user: CreateUser, http: HttpConnector): Promise<User> => {
  /** create user */
  (user as any)["test"] = true;
  const res = await http.post("/users/create", user);
 
  return res as User;
};
