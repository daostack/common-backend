import { Timestamp } from 'firebase-admin/firestore'
import { PROPOSALS, PROPOSAL_STATE } from "../../../enums/governance/PROPOSALS"
import { BaseEntity } from "../../BaseEntity"
import { Moderation } from "../../Moderation"
import { VOTE_OUTCOME } from "../../../enums/VOTE_OUTCOME"
import { CirclesMap } from "../Circles"

export interface VoteTracker {
    [key: number]: {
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

    total: number,

    abstained: number,

    rejected: number,

    approved: number,

    totalMembersWithVotingRight: number

    notVoted: number
}

export interface GlobalDefinition {
    votingDuration: number    // time in hours
    discussionDuration: number    // time in hours
    quorum: number      // required percentage of common member votes with voting rights (any vote)
    weights: Weight[]  // sum of values is 100%, ordered array by value (descending)
    minApprove: number  // weight based percentage
    maxReject: number   // weight based percentage
}

export interface Weight {
    circles: CirclesMap,
    value: number
}
export interface BaseProposal extends BaseEntity {
    global: GlobalDefinition

    local: Record<string, unknown>

    limitations: Record<string, unknown>

    votes: CalculatedVotes

    data: Record<string, unknown> & {
        votingExpiresOn: Timestamp | null
        discussionExpiresOn: Timestamp | null
    }

    state: PROPOSAL_STATE

    approvalDate: Timestamp | null

    discussionId: string;

    type: PROPOSALS

    moderation: Moderation
}
