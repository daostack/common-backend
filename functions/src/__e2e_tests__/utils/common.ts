import { faker } from "@faker-js/faker";

import { Common } from "../../shared/interfaces/commons/Common";
import { CURRENCIES } from "../../shared/enums/CURRENCIES";
import { CreateCommonPayload } from "../../shared/types/CreateCommonPayload";

import { HttpConnector } from "../http.connector";

export const createCommon = async (http: HttpConnector): Promise<Common> => {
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

  return res as Common;
};
