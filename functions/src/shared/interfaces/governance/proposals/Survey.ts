import { PROPOSALS } from "../../../enums/governance/PROPOSALS"
import { BaseProposal } from "./BaseProposal"
import { SurveyArgs } from "../../../schemas/governance/survey"
import { firestore } from "firebase-admin"

export interface Survey extends BaseProposal {
    data: {
        votingExpiresOn: firestore.Timestamp | null
        discussionExpiresOn: firestore.Timestamp | null
        args: SurveyArgs
    },
    type: PROPOSALS.SURVEY

}
