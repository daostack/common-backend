
import { proposalsDb } from '../../../../proposals/db/proposals';
import { FUNDING_ALLOCATION_STATUS } from '../../../../shared/enums/FUNDING_ALLOCATION_STATUS';

export const deletePayoutDocs = async (proposalId: string, rejectionReason: string | null) => {
    return await proposalsDb.update(
        proposalId,
        {
            data: {
                tracker: {
                    status: FUNDING_ALLOCATION_STATUS.PENDING_INVOICE_UPLOAD
                },
                legal: {
                    payoutDocs: [],
                    payoutDocsUserComment: null,
                    totalInvoicesAmount: null,
                    payoutDocsRejectionReason: rejectionReason
                }
            }
        });
}

