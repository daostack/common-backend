import { faker } from "@faker-js/faker";

import { BaseEntity, User } from "../shared/interfaces";
import { CURRENCIES } from "../shared/enums/CURRENCIES";
import { CreateCommonPayload } from "../shared/types/CreateCommonPayload";
import "../util/logger";

import { HttpConnector, LoggedUser } from "./http.connector";
import "../settings";
import { resetDB } from "./utils/utils";

jest.setTimeout(60 * 60 * 24 * 1000);
jest.mock("../settings");

const alice: LoggedUser = {
  uid: "QRe32I1wG2H9P3jOqTSazBYijKMJ",
  email: "trustees-dev@daostack.io",
};

/** DO NOT DELETE */
if (!process.env.FIRESTORE_EMULATOR_HOST) {
  throw new Error(
    "Test can only run on emulator. It will delete all current data"
  );
}

describe("common", () => {
  const http = new HttpConnector(alice);

  beforeAll(async () => {
    await resetDB();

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

    console.log({ res });
  });

  test("create", async () => {
    const body: CreateCommonPayload = {
      userId: "",
      name: faker.company.name(),
      image: faker.image.imageUrl(),
      byline: faker.company.bs(),
      description: faker.company.bs(),
      links: [],
      video: {
        value: faker.internet.url(),
        title: faker.company.bs(),
      },
      gallery: [],
      tags: [],
      searchable: false,
      useTemplate: true,
      unstructuredRules: [],
      memberAdmittanceOptions: {
        minFeeMonthly: { amount: 1000, currency: CURRENCIES.USD },
        minFeeOneTime: { amount: 1000, currency: CURRENCIES.USD },
        paymentMustGoThrough: true,
      },
    };

    /* eslint-disable */
    const res = await http.post("/commons/create", body);
    /* eslint-enable */
    console.log({ res });
  });
});
