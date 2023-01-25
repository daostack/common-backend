import { CreateCommonPayload } from "../shared/types/CreateCommonPayload";

import { faker } from "@faker-js/faker";
import { create } from "../commons/controllers";
import { CURRENCIES } from "../shared/enums/CURRENCIES";

import "../util/logger";

describe("common", () => {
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
      
    const req = {
      body,
      user: {
        uid: "123",
      },
    };

    /* eslint-disable */
    await create(req as any, {} as any, () => {});
    /* eslint-enable */
  });
});
