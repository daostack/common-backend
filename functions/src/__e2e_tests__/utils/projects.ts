import { merge } from "lodash";
import { faker } from "@faker-js/faker";

import { HttpConnector } from "../http.connector";
import {
  ACTIONS,
  AssignCircleArgs,
  Common,
  CreateProjectActionArgs,
  EVENT_TYPES,
  PROPOSALS,
} from "../../shared";
import { AssignCircle } from "../../shared/interfaces/governance/proposals/AssignCircle";

import { Collection, getDoc } from "./firebase";
import { isCommonMember, joinCommon } from "./members";
import { httpBob } from "../setup";
import { runProposalFlow } from "./proposals";

export const createNewProjectProposal = (
  commonId: string,
  _subcommon: Partial<CreateProjectActionArgs["subcommonDefinition"]>,
  http: HttpConnector
) => {
  const type = ACTIONS.CREATE_PROJECT;

  const defaultSubcommon: CreateProjectActionArgs["subcommonDefinition"] = {
    name: "Subproject",
    byline: "",
    description: "",
    image: "",
    gallery: [],
    links: [],
    tags: [],
    unstructuredRules: [],
    video: null,
  };

  const subcommon = merge(defaultSubcommon, _subcommon);

  const args: CreateProjectActionArgs = {
    userId: "",
    commonId,
    subcommonDefinition: subcommon,
    newCircleArgs: {
      circleDefinition: {
        name: "Circle 0",
        allowedActions: {},
        allowedProposals: {},
        assignProposalDefinition: {
          global: {
            quorum: 0,
            weights: [
              {
                circles: ["2"],
                value: 100,
              },
            ],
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
            weights: [
              {
                circles: ["2"],
                value: 100,
              },
            ],
            minApprove: 50,
            maxReject: 50,
            votingDuration: 48,
            discussionDuration: 48,
          },
          local: {},
          limitations: {},
        },
        hierarchy: {
          tier: 0,
          exclusions: [],
        },
      },
      existingCircleChanges: [],
      includeInProposals: [],
    },
  };

  return http.post("/proposals/action", { type, args });
};

export const addUserToProject = async (
  projectId: string,
  userId: string,
  http: HttpConnector,
  httpJoin?: HttpConnector
) => {
  const { directParent } = await getCommon(projectId);
  if (directParent === null) throw new Error("parent not found");

  const isMember = await isCommonMember(directParent.commonId, userId);
  if (!isMember) {
    if (!httpJoin) throw new Error("Provide http to join");
    await joinCommon(directParent.commonId, httpBob);
  }

  const type = PROPOSALS.ASSIGN_CIRCLE;
  const args: AssignCircleArgs = {
    commonId: directParent.commonId,
    proposerId: http.logged.uid,
    title: `Assign ${userId} to project ${projectId}`,
    description: faker.company.bs(),
    images: [],
    links: [],
    files: [],
    circleId: directParent.circleId,
    userId: userId,
    circleVisibility: []
  };
  const proposal = await http.post<AssignCircle>("/proposals/create", {
    type,
    args,
  });
  await runProposalFlow(
    proposal.id,
    EVENT_TYPES.ASSIGN_CIRCLE_PROPOSAL_ACCEPTED
  );
  return proposal;
};

export const getCommon = async (commonId: string) => {
  return getDoc<Common>(Collection.Daos, commonId);
};
