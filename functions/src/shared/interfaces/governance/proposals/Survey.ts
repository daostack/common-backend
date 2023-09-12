import { PROPOSALS } from "../../../enums";
import { BaseProposal } from "./BaseProposal";
import { SurveyArgs } from "../../../schemas";
import { Timestamp } from "firebase-admin/firestore";

export interface Survey extends BaseProposal {
  data: {
    votingExpiresOn: Timestamp | null;
    discussionExpiresOn: Timestamp | null;
    args: Omit<SurveyArgs, "circleVisibility"> & {
      circleVisibilityByCommon: Record<string, string[]>;
    };
  };
  type: PROPOSALS.SURVEY;
}
