import { proposalsDb } from "../../../../proposals/db/proposals";
import { FUNDING_ALLOCATION_STATUS } from "../../../../shared/enums";

export const deletePayoutDocs = async (
  proposalId: string,
  rejectionReason: string | null
) => {
  return await proposalsDb.update(proposalId, {
    "data.tracker.status": FUNDING_ALLOCATION_STATUS.PENDING_INVOICE_UPLOAD,
    "data.legal.payoutDocs": [],
    "data.legal.payoutDocsUserComment": null,
    "data.legal.totalInvoicesAmount": null,
    "data.legal.payoutDocsRejectionReason": rejectionReason,
  });
};
