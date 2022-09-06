import { firestore } from "firebase-admin"
import { PROPOSALS } from "../../../enums/governance/PROPOSALS"
import { BaseProposal } from "./BaseProposal"
import { CreateCircleArgs } from "../../../schemas/governance/createCircle"


export interface CreateCircle extends BaseProposal {
    data: {
        votingExpiresOn: firestore.Timestamp | null
        discussionExpiresOn: firestore.Timestamp | null
        args: CreateCircleArgs
    },
    type: PROPOSALS.CREATE_CIRCLE
}
