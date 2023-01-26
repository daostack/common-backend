
import { faker } from "@faker-js/faker";
import { BaseEntity, User } from "src/shared/interfaces";
import { CURRENCIES } from "../shared/enums/CURRENCIES";

import { CreateCommonPayload } from "../shared/types/CreateCommonPayload";
import "../util/logger";
import { HttpConnector, LoggedUser } from "./http.connector";

jest.setTimeout(60*60*24);

const alice: LoggedUser = {
  uid: "QRe32I1wG2H9P3jOqTSazBYijKMJ", 
  email: "trustees-dev@daostack.io"
};

describe("common", () => {
  const http = new HttpConnector(alice);

  beforeAll(async () => {
    const body: Omit<User, keyof BaseEntity> = {
      uid: '',
      country: '',
      photoURL: "http://some_url.com/cat.png",
      firstName: "Test",
      lastName: "User",
      displayName: "Displaying username",
      intro: "Hi there! I'm using Common!",
   };

    /** force test flag */
    /* eslint-disable */
    (body as any)['test'] = true;
    const res = await http.post(body, '/users/create');
    /* eslint-enable */
    
    console.log({res});

  });

  test("create", async () => {
    const body: CreateCommonPayload = {
      userId: '',
      name: faker.company.name(),
      image: faker.image.imageUrl(),
      byline: faker.company.bs(),
      description: faker.company.bs(),
      links: [],
      video: {
          value: faker.internet.url(),
          title: faker.company.bs()
      },
      gallery: [],
      tags: [],
      searchable: false,
      useTemplate: true,
      unstructuredRules: [],
      memberAdmittanceOptions: {
        minFeeMonthly: {amount: 1000, currency: CURRENCIES.USD},
        minFeeOneTime: {amount: 1000, currency: CURRENCIES.USD},
        paymentMustGoThrough: true
      }
    }
      
    
    /* eslint-disable */
    const res = await http.post(body, '/commons/create');
    /* eslint-enable */
    console.log({res})
  });
});
