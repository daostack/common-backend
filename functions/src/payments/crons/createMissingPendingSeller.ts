import * as functions from 'firebase-functions';
import { ProposalsCollection } from '../../proposals/db';
import { createSeller } from '../business/payme/payOut/createSeller';
import { createSellerDraft } from '../business/payme/payOut/createSellerDraft';
import { BankAccountDetailsDb } from '../db/bankAccountDetails';
import { SellersCollection } from '../db/sellers';


export const createMissingPendingSeller = functions.pubsub
    .schedule('*/15 * * * *') // every 15 minutes
    .onRun(async () => {
        const pendingSellerProposals =
            (await ProposalsCollection
                .where('type', '==', 'fundingRequest')
                .where('state', '==', 'passed')
                .where('fundingProcessStage', '==', 'pendingSellerApproval').get()).docs

        if (pendingSellerProposals.length) {
            for await (const proposal of pendingSellerProposals) {
                const [seller] = (await SellersCollection.where('userId', '==', proposal.data().proposerId).get()).docs

                if (!seller?.exists) {
                    const bankAccountDetails = await BankAccountDetailsDb.get(proposal.data().proposerId)

                    if (bankAccountDetails) {
                        await createSellerDraft(proposal.data().proposerId);
                        await createSeller(proposal.data().proposerId)
                    }
                }
            }
        }
    });

