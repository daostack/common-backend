import * as functions from 'firebase-functions';
import admin from 'firebase-admin';

import { ProposalsCollection, proposalsDb } from '../../../proposals/db';
import { FUNDING_PROCESS_STAGE } from '../../../shared/enums/FUNDING_PROCESS_STAGE';

import { COLLECTIONS } from '../../../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { PROPOSAL_TYPES } from '../../../shared/enums/PROPOSAL_TYPES';
import { IEvent } from '../../../shared/interfaces/events/IEvent';
import { PROPOSAL_FUNDING_STATE } from '../../../shared/enums/PROPOSAL_FUNDING_STATE';
import { transferFunds } from '../../business/payme/payOut/transferFunds';
import { sellerDb } from '../../db/sellers';
import { getTrusteeStoreKey } from '../../providers/payme/utils';
import { withdrawBalance } from '../../business/payme/payOut/withdrawBalance';
import { updateCommonReservedBalance } from '../../../commons/business';
import { FUNDING_REQUEST_STATE } from '../../../shared/enums/FUNDING_REQUEST_STATE';
import { IFundingRequestProposal } from '../../../shared/interfaces/proposals/IFundingRequestProposal';
import { createEvent } from '../../../util/db/eventDbService';
import { createPayoutLog } from '../../../payoutLogs/business'

export const onPaymeSellerValidationApproved = functions.firestore
    .document(`/${COLLECTIONS.Events}/{id}`)
    .onCreate(async (eventSnap, _context) => {
        const event = eventSnap.data() as IEvent;

        if (event.type === EVENT_TYPES.PAYME_SELLER_VALIDATION_APPROVED) {

            logger.notice("Seller was approved for user! attempting to finalize proposals", { proposalId: event.objectId });

            const { paymeSellerId, userId } = await sellerDb.get({ sellerId: event.objectId });

            const fundingProposals = await ProposalsCollection
                .where('type', '==', PROPOSAL_TYPES.FUNDING_REQUEST)
                .where('state', '==', FUNDING_REQUEST_STATE.PASSED)
                .where('fundingState', '==', PROPOSAL_FUNDING_STATE.IN_PROGRESS)
                .where('proposerId', '==', userId)
                .where('fundingProcessStage', '==', FUNDING_PROCESS_STAGE.PENDING_SELLER_APPROVAL)
                .get();

            if (fundingProposals.empty) {
                logger.notice('could not find funding proposals to continue!', { userId, paymeSellerId });
                return
            }

            await Promise.all(fundingProposals.docs.map(async proposal => {
                const { proposerId, fundingRequest: { amount }, commonId, actualAmountFromInvoices } = proposal.data() as IFundingRequestProposal;

                let updatedProposal = await proposalsDb.update({
                    id: proposal.id,
                    fundingProcessStage: FUNDING_PROCESS_STAGE.PENDING_WALLET_TRANSFER,
                })

                const transferFundsRequest = {
                    fromSeller: await getTrusteeStoreKey(),
                    toSeller: paymeSellerId,
                    actualAmountFromInvoices
                }

                createPayoutLog( { proposalId: proposal.id, description: 'Trying to transfer funds', data: { proposal: updatedProposal, transferFundsRequest } } )

                const transferFundsResponse = await transferFunds(transferFundsRequest)

                if (transferFundsResponse == true) {
                    createPayoutLog( { proposalId: proposal.id, description: 'Transferred funds successfully', data: { transferFundsResponse } } )
                    await proposalsDb.update({
                        id: proposal.id,
                        fundingProcessStage: FUNDING_PROCESS_STAGE.PENDING_BANK_WITHDRAWAL,
                    })

                } else {
                    createPayoutLog( { proposalId: proposal.id, description: 'Failed to transfer funds', data: { transferFundsResponse } } )
                    return
                }

                createPayoutLog( { proposalId: proposal.id, description: 'Trying to withdraw balance', data: { proposerId } } )
                const withdraw = await withdrawBalance(proposerId);
                if (withdraw == true) {
                    createPayoutLog( { proposalId: proposal.id, description: 'Transferred funds successfully', data: { withdraw } } )
                } else {
                    createPayoutLog( { proposalId: proposal.id, description: 'Failed to withdraw balance', data: { withdraw } } )
                    logger.error("could not withdraw funds!", { withdraw, proposal })
                    return
                }

                await updateCommonReservedBalance(commonId, amount, actualAmountFromInvoices);

                logger.info('Marking proposal as completed...', proposal);

                await proposalsDb.update({
                    id: proposal.id,
                    fundingProcessStage: FUNDING_PROCESS_STAGE.COMPLETED,
                    fundingState: PROPOSAL_FUNDING_STATE.FUNDED,
                    withdrawnAt: admin.firestore.Timestamp.now(),
                })

                await createEvent({
                    objectId: proposal.id,
                    type: EVENT_TYPES.FUNDING_REQUEST_TRANSFER_COMPLETED
                });

            }))
        }
    });
