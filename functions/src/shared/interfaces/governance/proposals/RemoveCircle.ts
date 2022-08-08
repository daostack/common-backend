import { firestore } from "firebase-admin"
import { PROPOSALS } from "../../../enums/governance/PROPOSALS"
import { BaseProposal } from "./BaseProposal"
import { RemoveCircleArgs } from "../../../schemas/governance/removeCircle"


export interface RemoveCircle extends BaseProposal {
    data: {
        votingExpiresOn: firestore.Timestamp | null
        discussionExpiresOn: firestore.Timestamp | null
        args: RemoveCircleArgs
    },
    type: PROPOSALS.REMOVE_CIRCLE
}
