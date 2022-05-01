import { firestore } from "firebase-admin"
import { PROPOSALS, PROPOSAL_STATE } from "../../../enums/governance/PROPOSALS"
import { BaseEntity } from "../../BaseEntity"
import { IVote } from "../../IVote"
export interface BaseProposal extends BaseEntity {
    global: {
        duration: number
        quorum: {
            [key: string]: {
                amount: number
            }
        }
        forMin: number
        againstMax: number
    }

    local: Record<string, unknown>

    limitations: Record<string, unknown>

    votes: {
        for: number

        against: number

        abstained: number

        readonly collection: firestore.CollectionReference<IVote> | null;
    }

    state: PROPOSAL_STATE

    data: Record<string, unknown>

    type: PROPOSALS
}
