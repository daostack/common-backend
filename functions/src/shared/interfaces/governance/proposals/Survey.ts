import { PROPOSALS } from "../../../enums/governance/PROPOSALS"
import { BaseProposal } from "./BaseProposal"
import { SurveyArgs } from "../../../schemas/governance/survey"
import { Timestamp } from 'firebase-admin/firestore';

export interface Survey extends BaseProposal {
    data: {
        votingExpiresOn: Timestamp | null
        discussionExpiresOn: Timestamp | null
        args: SurveyArgs
    },
    type: PROPOSALS.SURVEY

}
