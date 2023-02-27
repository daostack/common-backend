import { merge } from "lodash";

import { CreateProjectActionArgs } from "../../shared/schemas/governance/createProject";
import { ACTIONS } from "../../shared/enums/governance/ACTIONS";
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
                circles: ['2'],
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
                circles: ['2'],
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
      includeInProposals: []
    }
  };

  return http.post("/proposals/action", { type, args });
};
