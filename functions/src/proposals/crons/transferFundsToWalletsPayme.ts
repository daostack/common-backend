import * as functions from 'firebase-functions';
import admin from 'firebase-admin';

import { FUNDING_PROCESS_STAGE } from '../../shared/enums/FUNDING_PROCESS_STAGE';
import { PROPOSAL_FUNDING_STATE } from '../../shared/enums/PROPOSAL_FUNDING_STATE';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { proposalDb } from '../database';
import { sellerDb } from '../../payments/db/sellers';
import { transferFunds } from '../../payments/business/payme/payOut/transferFunds';
import { withdrawBalance } from '../../payments/business/payme/payOut/withdrawBalance';
import { IFundingRequestProposal } from '../../shared/interfaces/IFundingRequestProposal';
import { getTrusteeStoreKey } from '../../payments/providers/payme/utils';
import { createPayoutLog } from '../../payoutLogs/business';
import { updateCommonReservedBalance } from '../../common/business/updateCommonReservedBalance';
import { createEvent } from '../../util/db/eventDbService';

export const transferFundsToWalletsPayme = functions.pubsub
    .schedule('0 0 * * *') // every day at 00:00
    .onRun(async () => {
        const pendingWalletTransferProposals = await proposalDb.getMany(
            {
                fundingProcessStage: FUNDING_PROCESS_STAGE.PENDING_WALLET_TRANSFER,
            }
        );

        await Promise.all(
            pendingWalletTransferProposals.map(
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

                    const { paymeSellerId } = await sellerDb.get({ userId: proposerId });

                    await createPayoutLog(
                        {
                            proposalId,
                            description: `[transferFundsToWalletsPayme cron] Trying to transfer funds for the proposal: ${proposalId}`,
                        }
                    );

                    const transferFundsResponse = await transferFunds({
                        fromSeller: await getTrusteeStoreKey(),
                        toSeller: paymeSellerId,
                        actualAmountFromInvoices,
                    });

                    if (transferFundsResponse === true) {
                        await createPayoutLog(
                            {
                                proposalId,
                                description: `[transferFundsToWalletsPayme cron] Successfully transferred funds for the proposal: ${proposalId}`,
                            }
                        );

                        await proposalDb.update({
                            id: proposalId,
                            fundingProcessStage: FUNDING_PROCESS_STAGE.PENDING_BANK_WITHDRAWAL,
                        })

                    } else {
                        await createPayoutLog(
                            {
                                proposalId,
                                description: `[transferFundsToWalletsPayme cron] Failed to transfer funds for the proposal: ${proposalId}`
                            }
                        );

                        return;
                    }

                    await createPayoutLog(
                        {
                            proposalId,
                            description: `[transferFundsToWalletsPayme cron] Trying to withdraw balance for the proposal: ${proposalId}`
                        }
                    );

                    const withdrawnBalanceResponse = await withdrawBalance(proposerId);

                    if (withdrawnBalanceResponse === true) {
                        await createPayoutLog(
                            {
                                proposalId,
                                description: `[transferFundsToWalletsPayme cron] Successfully withdrawn balance for the proposal: ${proposalId}`,
                            }
                        );
                    } else {
                        await createPayoutLog(
                            {
                                proposalId,
                                description: `[transferFundsToWalletsPayme cron] Failed to withdraw balance for the proposal: ${proposalId}`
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

                    await updateCommonReservedBalance(commonId, fundingAmount, actualAmountFromInvoices);

                    logger.info(
                        '[transferFundsToWalletsPayme cron] Marking proposal as completed...',
                        proposal
                    );

                    await proposalDb.update({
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
        ));
    });
