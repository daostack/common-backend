import { deletePayoutDocs as deletePayoutDocsBusiness } from "../../business/payme/payOut/deletePayoutDocs";

export const deletePayoutDocs = async (
  proposalId: string,
  rejectionReason = null
) => {
  deletePayoutDocsBusiness(proposalId, rejectionReason);
};
