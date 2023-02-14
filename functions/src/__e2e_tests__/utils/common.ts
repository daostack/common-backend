import { faker } from "@faker-js/faker";

import { Common } from "../../shared/interfaces/commons/Common";
import { CURRENCIES } from "../../shared/enums/CURRENCIES";
import { CreateCommonPayload } from "../../shared/types/CreateCommonPayload";
import { UnstructuredRules } from "../../shared/schemas/governance/governanceTemplate/unstructuredRules";

import { HttpConnector } from "../http.connector";
import { merge } from "lodash";
import { CreateProjectActionArgs } from "../../shared/schemas/governance/createProject";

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
  commonId: string,
  project: Partial<CreateProjectActionArgs>,
  http: HttpConnector
): Promise<Common> => {
  const unstructuredRules: UnstructuredRules = (project.subcommonDefinition &&
    project.subcommonDefinition.unstructuredRules) || [
    {
      title: "Rule 1",
      definition: "Follow Rule 1",
    },
  ];

  const subcommonDefinition: CreateProjectActionArgs["subcommonDefinition"] = {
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
  };

  const newCircleArgs: CreateProjectActionArgs["newCircleArgs"] = {
    circleDefinition: ,
    existingCircleChanges: [],
    includeInProposals: []
  };

  const def: CreateProjectActionArgs = {
    commonId,
    subcommonDefinition,
    newCircleArgs,
    userId: http.logged.uid,
  };

  const common = merge(def, project);

  return http.post("/proposals/action", common);
};
