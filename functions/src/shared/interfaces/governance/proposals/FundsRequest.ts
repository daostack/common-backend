import { PROPOSALS } from "../../../enums/governance/PROPOSALS"
import { BaseProposal } from "./BaseProposal"
import { BasicArgsProposal } from "../../../schemas/governance/basicArgsProposal"

export enum FUNDING_TYPES {
    MONTHLY = "MONTHLY",
    SINGLE = "SINGLE"
}

export type FundsRequestArgs = BasicArgsProposal;


export interface FundsRequest extends BaseProposal {
    type: PROPOSALS.FUNDS_REQUEST,
    data: { args: FundsRequestArgs },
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
