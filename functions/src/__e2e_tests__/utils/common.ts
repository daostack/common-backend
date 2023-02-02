import { faker } from "@faker-js/faker";

import { Common } from "../../shared/interfaces/commons/Common";
import { CURRENCIES } from "../../shared/enums/CURRENCIES";
import { CreateCommonPayload } from "../../shared/types/CreateCommonPayload";

import { HttpConnector } from "../http.connector";
import { merge } from "lodash";

export const createCommon = async (
  http: HttpConnector,
  _common?: Partial<CreateCommonPayload>
): Promise<Common> => {
  const def: CreateCommonPayload = {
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

  const common = merge(def, _common);

  return http.post("/commons/create", common);
};
