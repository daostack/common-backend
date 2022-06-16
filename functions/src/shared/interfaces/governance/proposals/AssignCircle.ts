import { firestore } from "firebase-admin"
import { PROPOSALS } from "../../../enums/governance/PROPOSALS"
import { BaseProposal } from "./BaseProposal"
import { AssignCircleArgs } from "../../../schemas/governance/assignCircle"


export interface AssignCircle extends BaseProposal {
    data: {
        votingExpiresOn: firestore.Timestamp | null
        discussionExpiresOn: firestore.Timestamp | null
        args: AssignCircleArgs
    },
    type: PROPOSALS.ASSIGN_CIRCLE
}
