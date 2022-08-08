import { PROPOSALS } from "../../../enums/governance/PROPOSALS"
import { BaseProposal } from "./BaseProposal"
import { BasicArgsProposal } from "../../../schemas/governance/basicArgsProposal"
import { firestore } from "firebase-admin";

export enum FUNDING_TYPES {
    MONTHLY = "MONTHLY",
    SINGLE = "SINGLE"
}

export type FundsRequestArgs = BasicArgsProposal;


export interface FundsRequest extends BaseProposal {
    type: PROPOSALS.FUNDS_REQUEST,
    data: {
        args: FundsRequestArgs,
        votingExpiresOn: firestore.Timestamp | null
        discussionExpiresOn: firestore.Timestamp | null
    },
    limitations: {
        minAmount: number
        maxAmount: number
    },
    local: {
        allowedPaymentTypes: {
            [FUNDING_TYPES.MONTHLY]: boolean
            [FUNDING_TYPES.SINGLE]: boolean
        }
    }
}
