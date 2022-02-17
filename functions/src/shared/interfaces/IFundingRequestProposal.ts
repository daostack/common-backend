import { firestore } from "firebase-admin";

import { IBaseProposal } from "./IBaseProposal";
import { IProposalDescription } from "./IProposalDescription";
import { IProposalImage } from "./IProposalImage";
import { IProposalFile } from "./IProposalFile";
import { IDocInfo } from "./payments/IDocInfo";

import { PROPOSAL_FUNDING_STATE } from "../enums/PROPOSAL_FUNDING_STATE";
import { FUNDING_REQUEST_STATE } from "../enums/FUNDING_REQUEST_STATE";
import { FUNDING_PROCESS_STAGE } from "../enums/FUNDING_PROCESS_STAGE";
import { PROPOSAL_TYPES } from "../enums/PROPOSAL_TYPES";

/**
 * The extended version of the proposal including
 * the fields for funding requests
 */
export interface IFundingRequestProposal extends IBaseProposal {
  type: PROPOSAL_TYPES.FUNDING_REQUEST;

  state: FUNDING_REQUEST_STATE;

  /**
   * The state of the funding (payout) of the proposal
   *
   * if doesn't exist on proposal, it's not relevant. (proposal in countdown or rejected)
   *
   * inProgress - funding is in progress
   * funded - The funding proposal was approved and payout for it was made. The link for that
   *          is on the payout side
   */
  fundingState?: PROPOSAL_FUNDING_STATE;

  /**
   * in favor of decoupling payment provider from proposal as much as possible,
   * info on specific requirement in the current stage of the payout
   */
  fundingProcessStage?: FUNDING_PROCESS_STAGE;

  /**
   * Object with some description of the proposal
   */
  description:
    | IProposalDescription
    | {
        /**
         * The proposal in short
         */
        title: string;

        /**
         * Collection of images supporting the request
         */
        images: IProposalImage[];

        /**
         * Collection of files supporting the request
         */
        files: IProposalFile[];
      };

  fundingRequest: {
    /**
     * The amount (in US cents) that was requested
     */
    amount: number;

    /**
     * Whether the funds have been send
     * to the requested
     */
    funded: boolean;
  };

  /**
   * List of data about uploaded legal documents (which are linked to the proposal)
   */
  payoutDocs: IDocInfo[];

  actualAmountFromInvoices?: number;

  /**
   * Optional user comment on payout Docs
   */
  payoutDocsComment?: string;

  payoutDocsRejectionReason?: string;

  invoicesNotUploadedNotificationsCounter?: number;

  withdrawnAt?: firestore.Timestamp;

  trusteeApprovedAt?: firestore.Timestamp;
}
