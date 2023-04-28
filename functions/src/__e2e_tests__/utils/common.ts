import { merge } from "lodash";
import { faker } from "@faker-js/faker";

import { createProjectAction } from "../../proposals/business/proposals/createProjectAction";

import { HttpConnector } from "../http.connector";
import { ACTIONS } from "../../shared/enums/governance/ACTIONS";
import { Common } from "../../shared/interfaces/commons/Common";
import { CIRCLE_TYPES } from "../../shared/interfaces/governance/Circles";
import { CreateProjectActionArgs } from "../../shared/schemas/governance/createProject";
import { UnstructuredRulesCreate } from "../../shared/schemas/governance/governanceTemplate/unstructuredRules";
import { CreateCommonPayload } from "../../shared/types/CreateCommonPayload";

export type RecursivePartial<T> = {
  [P in keyof T]?: T[P] extends (infer U)[]
    ? RecursivePartial<U>[]
    : T[P] extends object
    ? RecursivePartial<T[P]>
    : T[P];
};

export const DEFAULT_COMMON: CreateCommonPayload = {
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
    minFeeMonthly: null,
    minFeeOneTime: null,
    paymentMustGoThrough: true,
  },
};

export const createCommon = async (
  _common: Partial<CreateCommonPayload>,
  http: HttpConnector
): Promise<Common> => {
  const common = merge(DEFAULT_COMMON, _common);

  return http.post("/commons/create", common);
};

export type CreateProjectResult = Awaited<
  ReturnType<typeof createProjectAction>
>;

export const leaveCommon = async (commonId: string, http: HttpConnector) => {
  return http.post("/commons/leave", { commonId, userId: "" });
};

export const createProject = async (
  commonId: string,
  project: RecursivePartial<CreateProjectActionArgs>,
  canAssignCircleId: string,
  http: HttpConnector
): Promise<CreateProjectResult> => {
  const unstructuredRules: UnstructuredRulesCreate =
    project.subcommonDefinition && project.subcommonDefinition.unstructuredRules
      ? (project.subcommonDefinition
          .unstructuredRules as UnstructuredRulesCreate)
      : [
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
      name: `A circle for common ${commonId}`,
      type: CIRCLE_TYPES.project,
      allowedActions: {},
      allowedProposals: {},
      hierarchy: null,
      assignProposalDefinition: {
        global: {
          quorum: 0,
          weights: [{ circles: [canAssignCircleId], value: 100 }],
          minApprove: 0,
          maxReject: 67,
          votingDuration: 0,
          discussionDuration: 0,
        },
        local: {},
        limitations: {},
      },
      removeProposalDefinition: {
        global: {
          quorum: 25,
          weights: [{ circles: [canAssignCircleId], value: 100 }],
          minApprove: 50,
          maxReject: 50,
          votingDuration: 48,
          discussionDuration: 48,
        },
        local: {},
        limitations: {},
      },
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

  return http.post<CreateProjectResult>("/proposals/action", {
    args: projectCreate,
    type: ACTIONS.CREATE_PROJECT,
  });
};
