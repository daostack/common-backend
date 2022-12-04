import { PROPOSALS } from "../../../enums/governance/PROPOSALS"
import { FUNDING_ALLOCATION_STATUS } from "../../../enums/FUNDING_ALLOCATION_STATUS"
import { BaseProposal } from "./BaseProposal"
import { DocInfo } from "../../payments/DocInfo"
import { Timestamp } from 'firebase-admin/firestore'
import { FundsAllocationArgs } from "../../../schemas/governance/fundsAllocation"
import { Price } from "../../../schemas/price"


export interface FundsAllocation extends BaseProposal {
    data: {
        votingExpiresOn: Timestamp | null
        discussionExpiresOn: Timestamp | null
        args: FundsAllocationArgs
        legal: {
            payoutDocs: DocInfo[]

            payoutDocsUserComment: string | null

            totalInvoicesAmount: Price | null

            payoutDocsRejectionReason: string | null
        },
        tracker: {
            status: FUNDING_ALLOCATION_STATUS

            invoicesNotUploadedNotificationsCounter: number

            trusteeApprovedAt: Timestamp | null

            withdrawnAt: Timestamp | null,
        }
    },
    type: PROPOSALS.FUNDS_ALLOCATION
}
