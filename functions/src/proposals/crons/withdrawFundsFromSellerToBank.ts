import * as functions from 'firebase-functions';
import admin from 'firebase-admin';
import { redlock } from '../../util/redis';
import { RedlockAbortSignal } from 'redlock';

import { proposalsDb } from '../db';
import { FUNDING_PROCESS_STAGE } from '../../shared/enums/FUNDING_PROCESS_STAGE';
import { PROPOSAL_FUNDING_STATE } from '../../shared/enums/PROPOSAL_FUNDING_STATE';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { IFundingRequestProposal } from '../../shared/interfaces/proposals/IFundingRequestProposal';
import { createPayoutLog } from '../../payoutLogs/business';
import { withdrawBalance } from '../../payments/business/payme/payOut/withdrawBalance';
import { updateCommonReservedBalance } from '../../commons/business';
import { createEvent } from '../../util/db/eventDbService';
import { sellerDb } from '../../payments/db/sellers';
import { getSellers } from '../../payments/providers/payme/payOut/getSellers';
import { transferFunds } from '../../payments/business/payme/payOut/transferFunds';
import { getTrusteeStoreKey } from '../../payments/providers/payme/utils';
import { PaymentError } from '../../util/errors';
import { SELLER_STATUSES } from '../../shared/enums/SELLER_STATUSES';


export const withdrawFundsFromSellerToBank = functions.pubsub
    .schedule('*/15 * * * *') // every 15 minutes
    .onRun(async () => {

        const pendingBankWithdrawalProposals = await proposalsDb.getMany(
            {
                fundingProcessStage: FUNDING_PROCESS_STAGE.PENDING_BANK_WITHDRAWAL,
            }
        ) as IFundingRequestProposal[];

        for await (const proposal of pendingBankWithdrawalProposals) {
            const {
                id: proposalId,
                proposerId,
                fundingRequest: {
                    amount: fundingAmount,
                },
                actualAmountFromInvoices,
                commonId
            } = proposal;

            const seller = await sellerDb.get({ userId: proposerId }, true)

            await redlock.using([seller.id], 5000, async (signal: RedlockAbortSignal) => {

                const {
                    seller_approved, seller_wallets: { ILS: { wallet_total } }
                } = (await getSellers({ seller_payme_id: [seller.paymeSellerId] })).items[0]

                if (seller_approved) {

                    if (seller.status !== SELLER_STATUSES.APPROVED) {
                        await sellerDb.update({ status: SELLER_STATUSES.APPROVED }, proposerId)
                    }

                    if (wallet_total) {
                        logger.notice('found money in seller wallet, transferring back to trustee', seller)
                        try {
                            await transferFunds({ fromSeller: seller.paymeSellerId, toSeller: await getTrusteeStoreKey(), actualAmountFromInvoices: wallet_total })
                        } catch (e) {
                            throw new PaymentError('Couldnt transfer unused funds to trustees from seller, aborting', { seller, proposal })
                        }
                    }

                    try {
                        const transferFundsRequest = {
                            fromSeller: await getTrusteeStoreKey(),
                            toSeller: seller.paymeSellerId,
                            actualAmountFromInvoices,
                        }

                        await transferFunds(transferFundsRequest)

                    } catch (e) {
                        throw new PaymentError('Couldnt transfer unused funds to seller, aborting', { seller, proposal })
                    }

                    try {
                        const withdrawnBalanceResponse = await withdrawBalance(proposerId);

                        if (withdrawnBalanceResponse === true) {
                            await createPayoutLog(
                                {
                                    proposalId,
                                    description: `[withdrawFundsFromSellerToBank cron] Successfully withdrawn balance for the proposal: ${proposalId}`,
                                }
                            );

                            await updateCommonReservedBalance(commonId, fundingAmount, actualAmountFromInvoices);

                            logger.info(
                                '[withdrawFundsFromSellerToBank cron] Marking proposal as completed...',
                                proposal
                            );

                            await proposalsDb.update({
                                id: proposalId,
                                fundingProcessStage: FUNDING_PROCESS_STAGE.COMPLETED,
                                fundingState: PROPOSAL_FUNDING_STATE.FUNDED,
                                withdrawnAt: admin.firestore.Timestamp.now(),
                            });

                            await createEvent({
                                objectId: proposalId,
                                type: EVENT_TYPES.FUNDING_REQUEST_TRANSFER_COMPLETED,
                            });

                        } else {
                            await createPayoutLog(
                                {
                                    proposalId,
                                    description: `[withdrawFundsFromSellerToBank cron] Couldnt withdraw balance for the proposal: ${proposalId}`,
                                    data: { withdrawnBalanceResponse }
                                }
                            );

                            if (withdrawnBalanceResponse.status_error_details === "Seller not validated") {
                                await proposalsDb.update({
                                    id: proposalId,
                                    fundingProcessStage: FUNDING_PROCESS_STAGE.PENDING_SELLER_APPROVAL,
                                });
                            }

                            throw new PaymentError('withdraw funds from seller, aborting', { withdrawnBalanceResponse, seller, proposal })

                        }

                    } catch (e) {
                        await transferFunds({ fromSeller: seller.paymeSellerId, toSeller: await getTrusteeStoreKey(), actualAmountFromInvoices })
                        throw new PaymentError('withdraw funds from seller, aborting', { seller, proposal, e })
                    }

                } else {
                    logger.notice('seller not approved, reverting stage to pending seller approval', { proposal })
                    await proposalsDb.update({
                        id: proposalId,
                        fundingProcessStage: FUNDING_PROCESS_STAGE.PENDING_SELLER_APPROVAL,
                    });
                }

                if (signal.aborted) throw signal.error
            })
        }
    });
