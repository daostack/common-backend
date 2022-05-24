import * as functions from 'firebase-functions';
import admin from 'firebase-admin';

import { proposalsDb } from '../db';
import { FUNDING_PROCESS_STAGE } from '../../shared/enums/FUNDING_PROCESS_STAGE';
import { PROPOSAL_FUNDING_STATE } from '../../shared/enums/PROPOSAL_FUNDING_STATE';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { IFundingRequestProposal } from '../../shared/interfaces/proposals/IFundingRequestProposal';
import { createPayoutLog } from '../../payoutLogs/business';
import { withdrawBalance } from '../../payments/business/payme/payOut/withdrawBalance';
import { updateCommonReservedBalance } from '../../commons/business';
import { createEvent } from '../../util/db/eventDbService';


/**
 * since we cant state amount to withdraw, we need to withdraw all at once.
 */
export const withdrawFundsFromSellerToBank = functions.pubsub
    .schedule('0 0 * * *') // every day at 00:00
    .onRun(async () => {

        const tracker = {}

        const pendingBankWithdrawalProposals = await proposalsDb.getMany(
            {
                fundingProcessStage: FUNDING_PROCESS_STAGE.PENDING_BANK_WITHDRAWAL,
            }
        );

        await Promise.all(
            pendingBankWithdrawalProposals.map(
                async (proposal: IFundingRequestProposal) => {
                    const {
                        id: proposalId,
                        proposerId,
                        fundingRequest: {
                            amount: fundingAmount,
                        },
                        actualAmountFromInvoices,
                        commonId
                    } = proposal;

                    await createPayoutLog(
                        {
                            proposalId,
                            description: `[withdrawFundsFromSellerToBank cron] Trying to withdraw balance for the proposal: ${proposalId}`,
                            data: { proposal }
                        }
                    );

                    if (tracker[proposerId]) {
                        await createPayoutLog(
                            {
                                proposalId,
                                description: `[withdrawFundsFromSellerToBank cron] Successfully withdrawn balance for the proposal: ${proposalId}`
                            }
                        );
                    } else {
                        const withdrawnBalanceResponse = await withdrawBalance(proposerId);

                        if (withdrawnBalanceResponse === true) {
                            tracker[proposerId] = true

                            await createPayoutLog(
                                {
                                    proposalId,
                                    description: `[withdrawFundsFromSellerToBank cron] Successfully withdrawn balance for the proposal: ${proposalId}`,
                                    data: { withdrawnBalanceResponse }
                                }
                            );
                        } else {
                            await createPayoutLog(
                                {
                                    proposalId,
                                    description: `[withdrawFundsFromSellerToBank cron] Failed to withdraw balance for the proposal: ${proposalId}`,
                                    data: { withdrawnBalanceResponse }
                                }
                            );

                            logger.error(
                                'Could not withdraw funds!',
                                {
                                    withdrawnBalanceResponse,
                                    proposal,
                                }
                            );

                            if (withdrawnBalanceResponse.status_error_details === "Seller not validated") {
                                await proposalsDb.update({
                                    id: proposalId,
                                    fundingProcessStage: FUNDING_PROCESS_STAGE.PENDING_SELLER_APPROVAL,
                                });
                            }



                            if (Number(withdrawnBalanceResponse.status_error_code) === 352) {
                                await proposalsDb.update({
                                    id: proposalId,
                                    fundingProcessStage: FUNDING_PROCESS_STAGE.PENDING_WALLET_TRANSFER,
                                });
                            }

                            await proposalsDb.update({
                                id: proposalId,
                                fundingProcessStage: FUNDING_PROCESS_STAGE.PENDING_BANK_WITHDRAWAL,
                            });

                            return;
                        }
                    }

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
                }
            )
        );
    });
