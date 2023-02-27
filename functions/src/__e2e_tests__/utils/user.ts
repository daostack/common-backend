import { CreateUser } from "../../shared";
import { User } from "../../shared/interfaces";

import { HttpConnector } from "../http.connector";

export const createUser = async (user: CreateUser, http: HttpConnector): Promise<User> => {
  /** create user */
  (user as any)["test"] = true;
  const res = await http.post("/users/create", user);
 
  return res as User;
};
