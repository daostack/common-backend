import { faker } from "@faker-js/faker";

import { Common } from "../../shared/interfaces/commons/Common";
import { CURRENCIES } from "../../shared/enums/CURRENCIES";
import { CreateCommonPayload } from "../../shared/types/CreateCommonPayload";
import { UnstructuredRules } from "../../shared/schemas/governance/governanceTemplate/unstructuredRules";

import { HttpConnector } from "../http.connector";
import { merge } from "lodash";
import { CreateSubCommonPayload } from "../../shared/schemas/createSubCommon";

export const createCommon = async (
  _common: Partial<CreateCommonPayload>,
  http: HttpConnector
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

export const createProject = async (
  project: Partial<CreateSubCommonPayload> & {
    commonId: string;
    circleId: string;
  },
  http: HttpConnector
): Promise<Common> => {
  const unstructuredRules: UnstructuredRules = project.unstructuredRules || [
    {
      title: "Rule 1",
      definition: "Follow Rule 1",
    },
  ];

  const def: CreateSubCommonPayload = {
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
    unstructuredRules,
    commonId: "",
    circleId: "",
  };

  const common = merge(def, project);

  return http.post("/commons/subcommon/create", common);
};
