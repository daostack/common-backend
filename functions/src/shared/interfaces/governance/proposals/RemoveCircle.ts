import { firestore } from "firebase-admin"
import { PROPOSALS } from "../../../enums/governance/PROPOSALS"
import { BaseProposal } from "./BaseProposal"
import { RemoveCircleArgs } from "../../../schemas/governance/removeCircle"


export interface RemoveCircle extends BaseProposal {
    data: {
        expiresOn: firestore.Timestamp
        args: RemoveCircleArgs
    },
    type: PROPOSALS.REMOVE_CIRCLE
}
