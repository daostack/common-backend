import { AddPayoutDocs } from '../../../shared/types/AddPayoutDocs';
import { proposalsDb } from '../../../proposals/db/proposals';
import { createEvent } from '../../../util/dbutils/eventDbService';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { ArgumentError } from '../../../util/errors';
import { FundsAllocation } from '../../../shared/interfaces/governance/proposals/FundsAllocation';
import { PROPOSALS } from '../../../shared/enums/governance/PROPOSALS';
import { CURRENCIES } from '../../../shared/enums/CURRENCIES';

export const addPayoutDocs = async (payload: AddPayoutDocs) => {
    const totalInvoicesAmount = payload.payoutDocs.reduce((prev, curr) => {
        return curr?.amount?.amount ? prev + curr.amount.amount : prev
    }, 0);

    const { data: { args: { amount } }, type } = await proposalsDb.get(payload.proposalId, true) as FundsAllocation

    if (type !== PROPOSALS.FUNDS_ALLOCATION) throw new ArgumentError("cant add payout docs to non funds allocation proposal")

    if (totalInvoicesAmount > amount.amount) throw new ArgumentError("Cant have a higher actual amount from invoices from the initial amount in the proposal");

    const updatedDoc = await proposalsDb.update(
        payload.proposalId,
        {
            data: {
                legal: {
                    payoutDocs: payload.payoutDocs,
                    payoutDocsUserComment: payload.payoutDocsComment,
                    payoutDocsRejectionReason: null,
                    totalInvoicesAmount: { amount: totalInvoicesAmount, currency: CURRENCIES.ILS }
                },
            }
        }
    );

    await createEvent({
        objectId: payload.proposalId,
        type: EVENT_TYPES.FUNDING_REQUEST_INVOICES_UPLOADED
    });

    return updatedDoc
};
