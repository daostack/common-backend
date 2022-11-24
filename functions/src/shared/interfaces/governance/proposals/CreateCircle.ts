import { Timestamp } from 'firebase-admin/firestore'
import { PROPOSALS } from "../../../enums/governance/PROPOSALS"
import { BaseProposal } from "./BaseProposal"
import { CreateCircleArgs } from "../../../schemas/governance/createCircle"


export interface CreateCircle extends BaseProposal {
    data: {
        votingExpiresOn: Timestamp | null
        discussionExpiresOn: Timestamp | null
        args: CreateCircleArgs
    },
    type: PROPOSALS.CREATE_CIRCLE
}
