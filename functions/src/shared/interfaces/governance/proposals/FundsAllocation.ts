import { PROPOSALS, FUNDING_ALLOCATION_STATUS } from "../../../enums";
import { BaseProposal } from "./BaseProposal";
import { DocInfo } from "../../payments";
import { Timestamp } from "firebase-admin/firestore";
import { FundsAllocationArgs, Price } from "../../../schemas";

export interface FundsAllocation extends BaseProposal {
  data: {
    votingExpiresOn: Timestamp | null;
    discussionExpiresOn: Timestamp | null;
    args: Omit<FundsAllocationArgs, "circleVisibility"> & {
      circleVisibilityByCommon: Record<string, string[]>;
    };
    legal: {
      payoutDocs: DocInfo[];

      payoutDocsUserComment: string | null;

      totalInvoicesAmount: Price | null;

      payoutDocsRejectionReason: string | null;
    };
    tracker: {
      status: FUNDING_ALLOCATION_STATUS;

      invoicesNotUploadedNotificationsCounter: number;

      trusteeApprovedAt: Timestamp | null;

      withdrawnAt: Timestamp | null;
    };
  };
  type: PROPOSALS.FUNDS_ALLOCATION;
}
