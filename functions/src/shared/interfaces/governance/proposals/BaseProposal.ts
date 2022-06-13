import { firestore } from "firebase-admin"
import { PROPOSALS, PROPOSAL_STATE } from "../../../enums/governance/PROPOSALS"
import { BaseEntity } from "../../BaseEntity"
import { Moderation } from "../../Moderation"
import { VOTE_OUTCOME } from "../../../enums/VOTE_OUTCOME"

export interface VoteTracker {
    [key: string]: {
        [VOTE_OUTCOME.APPROVED]: number
        [VOTE_OUTCOME.ABSTAINED]: number
        [VOTE_OUTCOME.REJECTED]: number
    }
}

export interface CalculatedVotes {
    circles: VoteTracker

    weightedApproved: number,

    weightedAbstained: number,

    weightedRejected: number,

    total: number

    abstained: number

    rejected: number

    approved: number
}

export interface BaseProposal extends BaseEntity {
    global: {
        duration: number    // time in hours
        quorum: number      // required percentage of common member votes (any vote)
        weights: { circles: number, value: number }[]  // sum of values is 100%, ordered array by value (descending)
        minApprove: number  // weight based percentage
        maxReject: number   // weight based percentage
    }

    local: Record<string, unknown>

    limitations: Record<string, unknown>

    votes: CalculatedVotes

    data: { expiresOn: firestore.Timestamp } & Record<string, unknown>

    state: PROPOSAL_STATE

    approvalDate: firestore.Timestamp | null

    messageCount: number

    type: PROPOSALS

    moderation: Moderation
}
