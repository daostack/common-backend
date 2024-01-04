import { Factory } from "fishery";
import { faker } from "@faker-js/faker";
import { signInUser } from "../utils/firebase/auth";
import { CreatedFirebaseUser, firebaseUserFactory } from "./firebaseUser";
import { ApiEndpoints, api } from "../api";
import { flushTriggers } from "../utils/firebase";

export type UserFactoryArg = {
  user: CreatedFirebaseUser;
  photoURL: string;
  firstName: string;
  lastName: string;
  country?: string;
  phoneNumber?: string;
  intro?: string;
  provider?: string;
};

export const userFactory = Factory.define<UserFactoryArg, any, CreatedFirebaseUser>(({ associations, onCreate }) => {
  onCreate(async (data) => {
    // eslint-disable-next-line prefer-const
    let { user, ...payload } = data;
    if (user.uid === "") {
      user = await firebaseUserFactory.create(user);
    }
    const auth = await signInUser(user.email, user.password);
    await api.post(ApiEndpoints.CreateUser, payload, {
      headers: {
        Authorization: `${auth.idToken}`,
      },
      validateStatus: (status) => status === 200,
    });
    await flushTriggers();
    return user;
  });

  const user = associations.user || {
    ...firebaseUserFactory.build(),
    uid: "",
    kind: faker.string.alpha(),
  };
  return {
    user: user,
    photoURL: user.photoUrl || faker.image.url(),
    displayName: user.displayName,
    firstName: user.displayName.split(" ")[0],
    lastName: user.displayName.split(" ")[1],
    country: faker.location.countryCode(),
    phoneNumber: user.phoneNumber || faker.phone.number("+1-###-###-####"),
    intro: faker.lorem.paragraph(),
  };
});
