import { Timestamp } from "firebase-admin/firestore";
import { PROPOSALS } from "../../../enums";
import { BaseProposal } from "./BaseProposal";
import { RemoveCircleArgs } from "../../../schemas";

export interface RemoveCircle extends BaseProposal {
  data: {
    votingExpiresOn: Timestamp | null;
    discussionExpiresOn: Timestamp | null;
    args: Omit<RemoveCircleArgs, "circleVisibility"> & {
      circleVisibilityByCommon: Record<string, string[]>;
    };
  };
  type: PROPOSALS.REMOVE_CIRCLE;
}
