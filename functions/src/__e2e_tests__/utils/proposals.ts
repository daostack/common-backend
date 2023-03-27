import { faker } from "@faker-js/faker";
import { merge } from "lodash";
import { countAndFinalizeProposal } from "../../proposals/business/proposals/countAndFinalizeProposal";
import { onEvent } from "../../proposals/triggers";

import {
  PROPOSALS,
  ACTIONS,
  CreateProjectActionArgs,
  MemberAdmittanceArgs,
  MemberAdmittance,
  CreateVoteArgs,
  Vote,
  EVENT_TYPES,
  IEvent,
} from "../../shared";

import { HttpConnector } from "../http.connector";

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

export const createNewMemberProposal = (
  commonId: string,
  args: Partial<MemberAdmittanceArgs>,
  http: HttpConnector
): Promise<MemberAdmittance> => {
  const type = PROPOSALS.MEMBER_ADMITTANCE;

  const defaultMember: MemberAdmittanceArgs = {
    commonId,
    description: faker.company.bs(),
    title: faker.company.name(),
    links: [],
    proposerId: "",
    images: [],
    files: [],
    feeOneTime: null,
    feeMonthly: null,
    fromSupportersFlow: false,
    receiveEmails: false,
    userWhatsapp: false,
    circleVisibility: []
  };

  const mergedArgs = merge(defaultMember, args);

  return http.post("/proposals/create", { type, args: mergedArgs });
};

export type CreateVoteArgsMod = Omit<CreateVoteArgs, "voterId">;

export const voteOnProposal = (
  args: CreateVoteArgsMod,
  http: HttpConnector
): Promise<Vote> => {
  return http.post("/proposals/vote", args);
};

export const runProposalFlow = async (
  proposalId: string,
  eventType: EVENT_TYPES
) => {
  await countAndFinalizeProposal(proposalId);
  await onEvent({
    data: () => {
      return {
        type: eventType,
        objectId: proposalId,
      } as IEvent;
    },
  });
};
