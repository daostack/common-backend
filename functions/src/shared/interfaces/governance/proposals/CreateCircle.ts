import { Timestamp } from "firebase-admin/firestore";
import { PROPOSALS } from "../../../enums";
import { BaseProposal } from "./BaseProposal";
import { CreateCircleArgs } from "../../../schemas";

export interface CreateCircle extends BaseProposal {
  data: {
    votingExpiresOn: Timestamp | null;
    discussionExpiresOn: Timestamp | null;
    args: Omit<CreateCircleArgs, "circleVisibility"> & {
      circleVisibilityByCommon: Record<string, string[]>;
    };
  };
  type: PROPOSALS.CREATE_CIRCLE;
}
