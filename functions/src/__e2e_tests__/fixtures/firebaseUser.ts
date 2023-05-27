import { Factory } from "fishery";
import { faker } from "@faker-js/faker";
import { createUser } from "../utils/firebase";

export type FirebaseUser = {
  email: string;
  password: string;
  displayName: string;
  photoUrl?: string;
  phoneNumber?: string;
};
export type CreatedFirebaseUser = FirebaseUser & {
  kind: string;
  uid: string;
};
export const firebaseUserFactory = Factory.define<
  FirebaseUser,
  any,
  CreatedFirebaseUser
>(({ onCreate }) => {
  onCreate(async (userPayload) => {
    const user = await createUser(userPayload);
    return {
      ...userPayload,
      uid: user.localId,
      kind: user.kind,
    };
  });

  return {
    email: faker.internet.email(),
    password: faker.internet.password(),
    photoUrl: faker.image.url(),
    displayName: faker.person.fullName(),
    phoneNumber: faker.phone.number("+1-###-###-####"),
  };
});
