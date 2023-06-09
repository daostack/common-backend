import { Timestamp } from 'firebase-admin/firestore'
import { PROPOSALS } from "../../../enums"
import { BaseProposal } from "./BaseProposal"
import { AssignCircleArgs } from "../../../schemas"


export interface AssignCircle extends BaseProposal {
    data: {
        votingExpiresOn: Timestamp | null
        discussionExpiresOn: Timestamp | null
        args: AssignCircleArgs
    },
    type: PROPOSALS.ASSIGN_CIRCLE
}
