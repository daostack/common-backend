import { BaseProposal } from "./BaseProposal"

export enum FUNDING_TYPES {
    MONTHLY = "MONTHLY",
    SINGLE = "SINGLE"
}

export interface FundsRequestArgs {
    readonly userId: string
    readonly proposerId: string
    readonly commonId: string
}

export interface FundsRequest extends BaseProposal {
    args: FundsRequestArgs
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
