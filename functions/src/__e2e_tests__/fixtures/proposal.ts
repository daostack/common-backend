import { Factory } from "fishery";
import { faker } from "@faker-js/faker";
import { CreatedFirebaseUser } from "./firebaseUser";
import { sample } from "lodash";
import { CreatedCommon } from "./common";
import {
  AssignCircle,
  CreateCircle,
  DeleteCommon,
  FundsAllocation,
  MemberAdmittance,
  RemoveCircle,
  Survey,
  Proposal,
} from "../../shared/interfaces";
import { CURRENCIES, PROPOSALS } from "../../shared/enums";
import { ALLOCATE_FUNDS_TO } from "../../shared/schemas";
import { flushTriggers, signInUser } from "../utils/firebase";
import { ApiEndpoints, api } from "../api";

type AssignCirclePayload = {
  type: AssignCircle["type"];
  args: Omit<AssignCircle["data"]["args"], "proposerId">;
};
type CreateCirclePayload = {
  type: CreateCircle["type"];
  args: Omit<CreateCircle["data"]["args"], "proposerId">;
};
type DeleteCommonPayload = {
  type: DeleteCommon["type"];
  args: Omit<DeleteCommon["data"]["args"], "proposerId">;
};
type FundsAllocationPayload = {
  type: FundsAllocation["type"];
  args: Omit<FundsAllocation["data"]["args"], "proposerId">;
};
type MemberAdmittancePayload = {
  type: MemberAdmittance["type"];
  args: Omit<MemberAdmittance["data"]["args"], "proposerId">;
};
type RemoveCirclePayload = {
  type: RemoveCircle["type"];
  args: Omit<RemoveCircle["data"]["args"], "proposerId">;
};
type SurveyPayload = {
  type: Survey["type"];
  args: Omit<Survey["data"]["args"], "proposerId">;
};

type CreateProposalPayload =
  | AssignCirclePayload
  | CreateCirclePayload
  | DeleteCommonPayload
  | FundsAllocationPayload
  | MemberAdmittancePayload
  | RemoveCirclePayload
  | SurveyPayload;

export const proposalFactory = Factory.define<
  CreateProposalPayload,
  { common: CreatedCommon; proposer?: CreatedFirebaseUser },
  Proposal
>(({ params, transientParams, onCreate }) => {
  const { common, proposer } = transientParams;
  if (!common) throw new Error('"common" is required to create proposal');

  onCreate(async (payload) => {
    if (!proposer) throw new Error('"proposer" is required to create proposal');
    const auth = await signInUser(proposer.email, proposer.password);
    const res = await api
      .post(ApiEndpoints.CreateProposal, payload, {
        headers: {
          Authorization: `${auth.idToken}`,
        },
        validateStatus: (status) => status === 200,
      })
      .catch((err) => {
        console.log(err.response.data.error);
        throw new Error(err.response.data.error);
      });
    await flushTriggers();
    return res.data;
  });

  const type =
    params.type ||
    (sample([
      PROPOSALS.ASSIGN_CIRCLE,
      PROPOSALS.CREATE_CIRCLE,
      PROPOSALS.DELETE_COMMON,
      PROPOSALS.FUNDS_ALLOCATION,
      PROPOSALS.MEMBER_ADMITTANCE,
      PROPOSALS.REMOVE_CIRCLE,
      PROPOSALS.SURVEY,
    ]) as unknown as PROPOSALS);

  const basicArgs = {
    commonId: common.id,
    description: faker.lorem.paragraph(),
    title: faker.lorem.text(),
    circleVisibilityByCommon: {},
    images: [],
    links: [],
    files: [],
  };

  if (type === PROPOSALS.ASSIGN_CIRCLE) {
    const payload: AssignCirclePayload = {
      type,
      args: {
        ...basicArgs,
        circleId: "",
        userId: "",
      },
    };
    return payload;
  } else if (type === PROPOSALS.CREATE_CIRCLE) {
    const payload: CreateCirclePayload = {
      type,
      args: {
        ...basicArgs,
        existingCircleChanges: [],
        includeInProposals: [],
        circleDefinition: {
          name: faker.lorem.text(),
          allowedActions: {},
          allowedProposals: {},
          hierarchy: null,
          accessLevel: "public",
          derivedFrom: undefined,
          inheritFrom: undefined,
        },
      },
    };
    return payload;
  } else if (type === PROPOSALS.DELETE_COMMON) {
    const payload: DeleteCommonPayload = {
      type,
      args: {
        ...basicArgs,
      },
    };
    return payload;
  } else if (type === PROPOSALS.FUNDS_ALLOCATION) {
    const payload: FundsAllocationPayload = {
      type,
      args: {
        ...basicArgs,
        amount: { amount: faker.number.int(), currency: CURRENCIES.USD },
        to: ALLOCATE_FUNDS_TO.proposer,
      },
    };
    return payload;
  } else if (type === PROPOSALS.MEMBER_ADMITTANCE) {
    const payload: MemberAdmittancePayload = {
      type,
      args: {
        ...basicArgs,
        feeOneTime: null,
        feeMonthly: null,
        fromSupportersFlow: false,
        receiveEmails: false,
        userWhatsapp: false,
      },
    };
    return payload;
  } else if (type === PROPOSALS.REMOVE_CIRCLE) {
    const payload: RemoveCirclePayload = {
      type,
      args: {
        ...basicArgs,
        circleId: "",
        userId: "",
      },
    };
    return payload;
  } else if (type === PROPOSALS.SURVEY) {
    const payload: SurveyPayload = {
      type,
      args: {
        ...basicArgs,
      },
    };
    return payload;
  }

  throw new Error("Invalid proposal type");
});
