import * as functions from 'firebase-functions';

import { FUNDING_ALLOCATION_STATUS } from '../../shared/enums/FUNDING_ALLOCATION_STATUS';
import { FundsAllocation } from '../../shared/interfaces/governance/proposals/FundsAllocation';
import { proposalsDb } from '../db';
import { sellerDb } from '../../payments/db/sellers';
import { transferFunds } from '../../payments/business/payme/payOut/transferFunds';
import { getTrusteeStoreKey } from '../../payments/providers/payme/utils';
import { createPayoutLog } from '../../payoutLogs/business';
import { genericWhere } from '../../util/db/genericWhere';
import { Proposal } from '../../shared/interfaces/proposals/Proposal';
import { ProposalsCollection } from '../db';


export const transferFundsToWalletsPayme = functions.pubsub
    .schedule('*/10 * * * *') // every 10 minutes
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
                }
            ));
    });
