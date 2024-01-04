import { Factory } from "fishery";
import { faker } from "@faker-js/faker";
import { Governance, UnstructuredRule } from "../../shared/interfaces";
import { ApiEndpoints, api } from "../api";
import { CreatedFirebaseUser } from "./firebaseUser";
import { flushTriggers, signInUser } from "../utils/firebase";
import { ACTIONS, ProposalOutcomeUnit } from "../../shared/enums";
import { getHighestCircle } from "../../governance/business/getHighestCircle";

type Link = {
  title: string;
  value: string;
};

export type CommonFactoryObject = {
  name: string;
  image: string;
  byline?: string;
  description?: string;
  links?: Link[];
  video?: Link;
  gallery?: Link[];
  tags?: string[];
  searchable?: boolean;
  useTemplate: boolean;
  unstructuredRules?: UnstructuredRule[];
  memberAdmittanceOptions: {
    minFeeOneTime: { currency: "ILS" | "USD"; amount: number } | null;
    minFeeMonthly: { currency: "ILS" | "USD"; amount: number } | null;
    paymentMustGoThrough?: boolean;
  };
};
export type CreatedCommon = CommonFactoryObject & {
  id: string;
};
export const commonFactory = Factory.define<
  CommonFactoryObject,
  { owner: CreatedFirebaseUser; parent?: { governance: Governance } },
  CreatedCommon
>(({ onCreate, transientParams }) => {
  onCreate(async (payload) => {
    const { owner, parent } = transientParams;
    if (!owner) throw new Error("Owner is required to create common");
    const auth = await signInUser(owner.email, owner.password);
    if (!parent) {
      const res = await api.post(ApiEndpoints.CreateCommon, payload, {
        headers: {
          Authorization: `${auth.idToken}`,
        },
        validateStatus: (status) => status === 200,
      });
      await flushTriggers();
      return res.data;
    } else {
      const highestCircleId = getHighestCircle(parent.governance.circles).id;
      const res = await api
        .post(
          ApiEndpoints.ExecuteProposalAction,
          {
            type: ACTIONS.CREATE_PROJECT,
            args: {
              commonId: parent.governance.commonId,
              subcommonDefinition: payload,
              newCircleArgs: {
                circleDefinition: getProjectCircleDefinition(payload.name, highestCircleId),
              },
            },
          },
          {
            headers: {
              Authorization: `${auth.idToken}`,
            },
            validateStatus: (status) => status === 200,
          },
        )
        .catch((err) => {
          console.log(err.response.data);
          throw err;
        });
      await flushTriggers();
      return res.data.circleProjectSubcommon;
    }
  });

  return {
    name: faker.string.alpha(30),
    image: faker.image.url(),
    useTemplate: true,
    memberAdmittanceOptions: {
      minFeeOneTime: null,
      minFeeMonthly: null,
      paymentMustGoThrough: false,
    },
  };
});

function getProjectCircleDefinition(name: string, highestCircleId: string) {
  return {
    name,
    allowedActions: {},
    allowedProposals: {},
    assignProposalDefinition: {
      global: {
        quorum: 0,
        weights: [{ circles: [highestCircleId], value: 100 }],
        minApprove: 0,
        minApproveUnit: ProposalOutcomeUnit.PERCENT,
        maxReject: 67,
        maxRejectUnit: ProposalOutcomeUnit.PERCENT,
        votingDuration: 0,
        discussionDuration: 0,
      },
      local: {},
      limitations: {},
    },
    removeProposalDefinition: {
      global: {
        quorum: 25,
        weights: [{ circles: [highestCircleId], value: 100 }],
        minApprove: 50,
        minApproveUnit: ProposalOutcomeUnit.PERCENT,
        maxReject: 50,
        maxRejectUnit: ProposalOutcomeUnit.PERCENT,
        votingDuration: 48,
        discussionDuration: 48,
      },
      local: {},
      limitations: {},
    },
    hierarchy: null,
  };
}
