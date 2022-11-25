import { Timestamp } from 'firebase-admin/firestore'
import { PROPOSALS } from "../../../enums/governance/PROPOSALS"
import { BaseProposal } from "./BaseProposal"
import { AssignCircleArgs } from "../../../schemas/governance/assignCircle"


export interface AssignCircle extends BaseProposal {
    data: {
        votingExpiresOn: Timestamp | null
        discussionExpiresOn: Timestamp | null
        args: AssignCircleArgs
    },
    type: PROPOSALS.ASSIGN_CIRCLE
}
