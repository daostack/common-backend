import * as functions from 'firebase-functions';
import admin from 'firebase-admin';

import { proposalsDb } from '../db';
import { FUNDING_ALLOCATION_STATUS } from '../../shared/enums/FUNDING_ALLOCATION_STATUS';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { FundsAllocation } from '../../shared/interfaces/governance/proposals/FundsAllocation';
import { createPayoutLog } from '../../payoutLogs/business';
import { withdrawBalance } from '../../payments/business/payme/payOut/withdrawBalance';
import { updateCommonReservedBalance } from '../../commons/business';
import { createEvent } from '../../util/db/eventDbService';
import { genericWhere } from '../../util/db/genericWhere';
import { Proposal } from '../../shared/interfaces/proposals/Proposal';
import { ProposalsCollection } from '../db';


/**
 * since we cant state amount to withdraw, we need to withdraw all at once.
 */
export const withdrawFundsFromSellerToBank = functions.pubsub
    .schedule('0 0 * * *') // every day at 00:00
    .onRun(async () => {
        const tracker = {}

        const pendingBankWithdrawalProposals = await genericWhere<Proposal>(ProposalsCollection,
            { data: { tracker: { status: FUNDING_ALLOCATION_STATUS.PENDING_BANK_WITHDRAWAL } } }) as FundsAllocation[]



        await Promise.all(
            pendingBankWithdrawalProposals.map(
                async (proposal: FundsAllocation) => {
                    const {
                        id: proposalId,
                        data: {
                            args: {
                                proposerId,
                                commonId,
                                amount: fundingAmount
                            },
                            legal: {
                                totalInvoicesAmount
                            }
                        }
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
                                await proposalsDb.update(proposalId,
                                    {
                                        data: {
                                            tracker: {
                                                status: FUNDING_ALLOCATION_STATUS.PENDING_SELLER_APPROVAL
                                            }
                                        }
                                    }
                                ) as FundsAllocation;
                            }



                            if (Number(withdrawnBalanceResponse.status_error_code) === 352) {
                                await proposalsDb.update(proposalId,
                                    {
                                        data: {
                                            tracker: {
                                                status: FUNDING_ALLOCATION_STATUS.PENDING_WALLET_TRANSFER
                                            }
                                        }
                                    }
                                ) as FundsAllocation;
                            }

                            await proposalsDb.update(proposalId,
                                {
                                    data: {
                                        tracker: {
                                            status: FUNDING_ALLOCATION_STATUS.PENDING_BANK_WITHDRAWAL
                                        }
                                    }
                                }
                            ) as FundsAllocation;

                            return;
                        }

                        await updateCommonReservedBalance(commonId, fundingAmount, totalInvoicesAmount);

                        logger.info(
                            '[withdrawFundsFromSellerToBank cron] Marking proposal as completed...',
                            proposal
                        );

                        await proposalsDb.update(proposalId,
                            {
                                data: {
                                    tracker: {
                                        status: FUNDING_ALLOCATION_STATUS.COMPLETED,
                                        withdrawnAt: admin.firestore.Timestamp.now()
                                    }
                                }
                            }
                        ) as FundsAllocation;

                        await createEvent({
                            objectId: proposalId,
                            type: EVENT_TYPES.FUNDING_REQUEST_TRANSFER_COMPLETED,
                        });
                    }
                })
        );
    });
