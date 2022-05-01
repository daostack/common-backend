import { PROPOSALS } from "../../../enums/governance/PROPOSALS"
import { FUNDING_ALLOCATION_STATUS } from "../../../enums/FUNDING_ALLOCATION_STATUS"
import { BaseProposal } from "./BaseProposal"
import { DocInfo } from "../../payments/DocInfo"
import { firestore } from "firebase-admin"
import { BasicArgsProposal } from "../../../schemas/governance/basicArgsProposal"

export interface FundsAllocationArgs extends BasicArgsProposal {
    readonly proposerId: string
    readonly commonId: string
    amount: number
}


export interface FundsAllocation extends BaseProposal {
    data: {
        args: FundsAllocationArgs
        legal: {
            payoutDocs: DocInfo[]

            payoutDocsUserComment: string | null

            totalInvoicesAmount: number | null

            payoutDocsRejectionReason: string | null
        },
        tracker: {
            status: FUNDING_ALLOCATION_STATUS

            invoicesNotUploadedNotificationsCounter: number

            trusteeApprovedAt: firestore.Timestamp | null

            withdrawnAt: firestore.Timestamp | null,
        }
    },
    type: PROPOSALS.FUNDS_ALLOCATION
}

