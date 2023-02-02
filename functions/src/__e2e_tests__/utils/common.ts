import { faker } from "@faker-js/faker";
import request from "supertest";

import { Common } from "../../shared/interfaces/commons/Common";
import { CURRENCIES } from "../../shared/enums/CURRENCIES";
import { CreateCommonPayload } from "../../shared/types/CreateCommonPayload";

import { commons } from "../..";

export const createCommon = async (): Promise<Common> => {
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
  const res = await request(commons)
    .post("/commons/create")
    .send(body)
    .set("Accept", "application/json");
  /* eslint-enable */

  console.log({ res });

  return {} as any;
};
