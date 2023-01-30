import { User, BaseEntity } from "../../shared/interfaces";

import { HttpConnector } from "../http.connector";

export const createUser = async (http: HttpConnector): Promise<User> => {
  /** create user */
  const body: Omit<User, keyof BaseEntity> = {
    uid: "",
    country: "",
    photoURL: "http://some_url.com/cat.png",
    firstName: "Test",
    lastName: "User",
    displayName: "Displaying username",
    intro: "Hi there! I'm using Common!",
  };

  /** force test flag */
  /* eslint-disable */
  (body as any)["test"] = true;
  const res = await http.post("/users/create", body);
  /* eslint-enable */

  return res as User;
};
