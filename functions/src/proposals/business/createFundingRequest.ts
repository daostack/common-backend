import { isCommonMember } from "../../common/business";
import { commonDb } from "../../common/database";
import { env } from "../../shared/configs/env";
import { STATUS_CODES } from "../../shared/enums/STATUS_CODES";
import { EVENT_TYPES } from "../../shared/enums/EVENT_TYPES";
import { PROPOSAL_TYPES } from "../../shared/enums/PROPOSAL_TYPES";
import { createEvent } from "../../util/db/eventDbService";
import { CommonError } from "../../util/errors";
import { Nullable } from "../../shared/types/Nullable";
import { validate } from "../../util/validate";
import { proposalDb } from "../database";
import { IFundingRequestProposal } from "../../shared/interfaces/IFundingRequestProposal";
import { IProposalFile } from "../../shared/interfaces/IProposalFile";
import { IProposalImage } from "../../shared/interfaces/IProposalImage";
import { IProposalLink } from "../../shared/interfaces/IProposalLink";
import { createFundingProposalValidationSchema } from "../../shared/schemas/createFundingProposalValidationSchema";
import { CreateFundingProposalPayload } from "../../shared/types/CreateFundingProposalPayload";

export const createFundingRequest = async (
  payload: CreateFundingProposalPayload
): Promise<IFundingRequestProposal> => {
  await validate<CreateFundingProposalPayload>(
    payload,
    createFundingProposalValidationSchema
  );

  // Acquire the necessary data
  const common = await commonDb.get(payload.commonId);

  // Check if user is member of the common
  if (!isCommonMember(common, payload.proposerId)) {
    throw new CommonError(
      "User tried to create funding request in common, that he is not part of",
      {
        statusCode: STATUS_CODES.Forbidden,

        userMessage:
          "You can only create funding requests in commons, that you are part of",

        commonId: common.id,
        userId: payload.proposerId,
      }
    );
  }

  // @question
  //    Is this necessary tho? The funding request should
  //    be made and paid when the common has enough funding?

  // @todo Check if the common has enough funds

  // Create the funding proposal
  const fundingProposal = await proposalDb.addProposal({
    proposerId: payload.proposerId,
    commonId: payload.commonId,

    type: PROPOSAL_TYPES.FUNDING_REQUEST,

    description: {
      title: payload.title,
      description: payload.description,
      links: (payload.links as Nullable<IProposalLink[]>) || [],
      images: (payload.images as Nullable<IProposalImage[]>) || [],
      files: (payload.files as Nullable<IProposalFile[]>) || [],
    },

    fundingRequest: {
      amount: payload.amount,
      funded: false,
    },

    countdownPeriod: env.durations.funding.countdownPeriod,
    quietEndingPeriod: env.durations.funding.quietEndingPeriod,
    payoutDocs: [],
  });

  // Emit funding request created event
  await createEvent({
    userId: payload.proposerId,
    objectId: fundingProposal.id,
    type: EVENT_TYPES.FUNDING_REQUEST_CREATED,
  });

  // Return the payload
  return fundingProposal as IFundingRequestProposal;
};
