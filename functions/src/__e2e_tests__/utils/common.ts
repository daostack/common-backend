import { faker } from "@faker-js/faker";

import {
  CreateCommonPayload,
  CreateProjectActionArgs,
  CURRENCIES,
  UnstructuredRulesCreate,
  Common,
  CIRCLE_TYPES,
  ACTIONS,
} from "../../shared";

import { HttpConnector } from "../http.connector";
import { merge } from "lodash";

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
  const unstructuredRules: UnstructuredRulesCreate = (project.subcommonDefinition &&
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

  const circleDefinition: CreateProjectActionArgs["newCircleArgs"]["circleDefinition"] =
    {
      name: `A circle for for common ${commonId}`,
      type: CIRCLE_TYPES.project,
      allowedActions: {},
      allowedProposals: {},
      hierarchy: null,
    };

  const newCircleArgs: CreateProjectActionArgs["newCircleArgs"] = {
    circleDefinition,
    existingCircleChanges: [],
    includeInProposals: [],
  };

  const def: CreateProjectActionArgs = {
    commonId,
    subcommonDefinition,
    newCircleArgs,
    userId: http.logged.uid,
  };

  const projectCreate = merge(def, project);

  return http.post("/proposals/action", {args: projectCreate, type: ACTIONS.CREATE_PROJECT });
};
