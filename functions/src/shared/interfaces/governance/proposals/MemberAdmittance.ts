import { PROPOSALS } from "../../../enums";
import { BaseProposal } from "./BaseProposal";
import { MemberAdmittanceArgs, Price } from "../../../schemas";
import { Timestamp } from "firebase-admin/firestore";

export interface MemberAdmittance extends BaseProposal {
  data: {
    votingExpiresOn: Timestamp | null;
    discussionExpiresOn: Timestamp | null;
    args: Omit<MemberAdmittanceArgs, "circleVisibility"> & {
      circleVisibilityByCommon: Record<string, string[]>;
    };
    paymentId?: string;
  };
  type: PROPOSALS.MEMBER_ADMITTANCE;
  local: {
    defaultCircle: string;
    optimisticAdmittance: boolean;
  };
  limitations: {
    minFeeOneTime: Price | null;
    minFeeMonthly: Price | null;
    paymentMustGoThrough: boolean;
  };
}
