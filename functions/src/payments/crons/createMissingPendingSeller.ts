import * as functions from 'firebase-functions';
import { ProposalsCollection } from '../../proposals/db';
import { createSeller } from '../business/payme/payOut/createSeller';
import { createSellerDraft } from '../business/payme/payOut/createSellerDraft';
import { BankAccountDetailsDb } from '../db/bankAccountDetails';
import { SellersCollection } from '../db/sellers';
import { genericWhere } from '../../util/db/genericWhere';
import { FUNDING_ALLOCATION_STATUS } from '../../shared/enums/FUNDING_ALLOCATION_STATUS';
import { FundsAllocation } from '../../shared/interfaces/governance/proposals/FundsAllocation';
import { Proposal } from '../../shared/interfaces/proposals/Proposal';
import { PROPOSALS, PROPOSAL_STATE } from '../../shared/enums/governance/PROPOSALS';


export const createMissingPendingSeller = functions.pubsub
    .schedule('*/15 * * * *') // every 15 minutes
    .onRun(async () => {
        const pendingSellerProposals = await genericWhere<Proposal>(ProposalsCollection,
            {
                type: PROPOSALS.FUNDS_ALLOCATION,
                state: PROPOSAL_STATE.PASSED,
                data: { tracker: { status: FUNDING_ALLOCATION_STATUS.PENDING_SELLER_APPROVAL } }
            }) as FundsAllocation[]

        if (pendingSellerProposals.length) {
            for await (const proposal of pendingSellerProposals) {
                const [seller] = (await SellersCollection.where('userId', '==', proposal.data.args.proposerId).get()).docs

                if (!seller?.exists) {
                    const bankAccountDetails = await BankAccountDetailsDb.get(proposal.data.args.proposerId)

                    if (bankAccountDetails) {
                        await createSellerDraft(proposal.data.args.proposerId);
                        await createSeller(proposal.data.args.proposerId)
                    }
                }
            }
        }
    });

