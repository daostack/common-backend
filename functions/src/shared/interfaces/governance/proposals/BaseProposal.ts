import { firestore } from "firebase-admin"
import { PROPOSALS, PROPOSAL_STATE } from "../../../enums/governance/PROPOSALS"
import { BaseEntity } from "../../BaseEntity"
import { Vote } from "../../Vote"
import { Moderation } from "../../Moderation"
export interface BaseProposal extends BaseEntity {
    global: {
        duration: number    // time in hours
        quorum: number      // required percentage of common member votes (any vote)
        weights: [{ circleId: string, value: number }, ...[{ circleId: string, value: number }]]  // sum of values is 100%, ordered array by value (descending)
        minApprove: number  // weight based percentage
        maxReject: number   // weight based percentage
    }

    local: Record<string, unknown>

    limitations: Record<string, unknown>

    votes: {
        circles: Record<string, {
            for: number

            against: number

            abstained: number
        }>

        readonly collection: firestore.CollectionReference<Vote> | null;
    }

    data: Record<string, unknown>

    state: PROPOSAL_STATE

    approvalDate: firestore.Timestamp | null

    type: PROPOSALS

    moderation: Moderation
}
