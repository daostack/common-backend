import { PROPOSALS } from "../../../enums";
import { BaseProposal } from "./BaseProposal";
import { DeleteCommonArgs } from "../../../schemas";
import { Timestamp } from "firebase-admin/firestore";

export interface DeleteCommon extends BaseProposal {
  data: {
    votingExpiresOn: Timestamp | null;
    discussionExpiresOn: Timestamp | null;
    args: Omit<DeleteCommonArgs, "circleVisibility"> & {
      circleVisibilityByCommon: Record<string, string[]>;
    };
  };
  type: PROPOSALS.DELETE_COMMON;
}
