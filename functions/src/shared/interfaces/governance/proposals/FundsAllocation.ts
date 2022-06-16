import { PROPOSALS } from "../../../enums/governance/PROPOSALS"
import { FUNDING_ALLOCATION_STATUS } from "../../../enums/FUNDING_ALLOCATION_STATUS"
import { BaseProposal } from "./BaseProposal"
import { DocInfo } from "../../payments/DocInfo"
import { firestore } from "firebase-admin"
import { FundsAllocationArgs } from "../../../schemas/governance/fundsAllocation"


export interface FundsAllocation extends BaseProposal {
    data: {
        votingExpiresOn: firestore.Timestamp | null
        discussionExpiresOn: firestore.Timestamp | null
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
