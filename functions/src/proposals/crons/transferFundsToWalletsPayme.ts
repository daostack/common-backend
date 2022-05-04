import * as functions from 'firebase-functions';
import admin from 'firebase-admin';

import { FUNDING_ALLOCATION_STATUS } from '../../shared/enums/FUNDING_ALLOCATION_STATUS';
import { FundsAllocation } from '../../shared/interfaces/governance/proposals/FundsAllocation';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { proposalsDb } from '../db';
import { sellerDb } from '../../payments/db/sellers';
import { transferFunds } from '../../payments/business/payme/payOut/transferFunds';
import { withdrawBalance } from '../../payments/business/payme/payOut/withdrawBalance';
import { getTrusteeStoreKey } from '../../payments/providers/payme/utils';
import { createPayoutLog } from '../../payoutLogs/business';
import { updateCommonReservedBalance } from '../../commons/business';
import { createEvent } from '../../util/db/eventDbService';
import { genericWhere } from '../../util/db/genericWhere';
import { Proposal } from '../../shared/interfaces/proposals/Proposal';
import { ProposalsCollection } from '../db';

export const transferFundsToWalletsPayme = functions.pubsub
    .schedule('0 0 * * *') // every day at 00:00
    .onRun(async () => {

        const pendingWalletTransferProposals = await genericWhere<Proposal>(ProposalsCollection,
            { data: { tracker: { status: FUNDING_ALLOCATION_STATUS.PENDING_WALLET_TRANSFER } } }) as FundsAllocation[]


        await Promise.all(
            pendingWalletTransferProposals.map(
                async (proposal) => {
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

                    const seller = await sellerDb.get({ userId: proposerId });
                    const paymeSellerId = seller.paymeSellerId

                    const transferFundsRequest = {
                        fromSeller: await getTrusteeStoreKey(),
                        toSeller: paymeSellerId,
                        totalInvoicesAmount,
                    }

                    await createPayoutLog(
                        {
                            proposalId,
                            description: `[transferFundsToWalletsPayme cron] Trying to transfer funds for the proposal: ${proposalId}`,
                            data: { proposal, seller, transferFundsRequest }
                        }
                    );

                    const transferFundsResponse = await transferFunds(transferFundsRequest);

                    if (transferFundsResponse === true) {
                        await createPayoutLog(
                            {
                                proposalId,
                                description: `[transferFundsToWalletsPayme cron] Successfully transferred funds for the proposal: ${proposalId}`,
                                data: { transferFundsResponse }
                            }
                        );

                        await proposalsDb.update(proposalId,
                            {
                                data: {
                                    tracker: {
                                        status: FUNDING_ALLOCATION_STATUS.PENDING_BANK_WITHDRAWAL
                                    }
                                }
                            }
                        ) as FundsAllocation;


                    } else {
                        await createPayoutLog(
                            {
                                proposalId,
                                description: `[transferFundsToWalletsPayme cron] Failed to transfer funds for the proposal: ${proposalId}`,
                                data: { transferFundsResponse }
                            }
                        );

                        return;
                    }

                    await createPayoutLog(
                        {
                            proposalId,
                            description: `[transferFundsToWalletsPayme cron] Trying to withdraw balance for the proposal: ${proposalId}`,
                            data: { proposerId }
                        }
                    );

                    const withdrawnBalanceResponse = await withdrawBalance(proposerId);

                    if (withdrawnBalanceResponse === true) {
                        await createPayoutLog(
                            {
                                proposalId,
                                description: `[transferFundsToWalletsPayme cron] Successfully withdrawn balance for the proposal: ${proposalId}`,
                                data: { withdrawnBalanceResponse }
                            }
                        );
                    } else {
                        await createPayoutLog(
                            {
                                proposalId,
                                description: `[transferFundsToWalletsPayme cron] Failed to withdraw balance for the proposal: ${proposalId}`,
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

                        return;
                    }

                    await updateCommonReservedBalance(commonId, fundingAmount, totalInvoicesAmount);

                    logger.info(
                        '[transferFundsToWalletsPayme cron] Marking proposal as completed...',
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
            ));
    });
