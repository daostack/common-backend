import * as functions from 'firebase-functions';
import admin from 'firebase-admin';

import { proposalDb } from '../database';
import { FUNDING_PROCESS_STAGE } from '../../shared/enums/FUNDING_PROCESS_STAGE';
import { PROPOSAL_FUNDING_STATE } from '../../shared/enums/PROPOSAL_FUNDING_STATE';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { createPayoutLog } from '../../payoutLogs/business';
import { withdrawBalance } from '../../payments/business/payme/payOut/withdrawBalance';
import { updateCommonReservedBalance } from '../../common/business/updateCommonReservedBalance';
import { createEvent } from '../../util/db/eventDbService';
import { IFundingRequestProposal } from '../../shared/interfaces/IFundingRequestProposal';

export const withdrawFundsFromSellerToBank = functions.pubsub
    .schedule('0 0 * * *') // every day at 00:00
    .onRun(async () => {
        const pendingBankWithdrawalProposals = await proposalDb.getMany(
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
                            description: `[withdrawFundsFromSellerToBank cron] Trying to withdraw balance for the proposal: ${proposalId}`
                        }
                    );

                    const withdrawnBalanceResponse = await withdrawBalance(proposerId);

                    if (withdrawnBalanceResponse === true) {
                        await createPayoutLog(
                            {
                                proposalId,
                                description: `[withdrawFundsFromSellerToBank cron] Successfully withdrawn balance for the proposal: ${proposalId}`,
                            }
                        );
                    } else {
                        await createPayoutLog(
                            {
                                proposalId,
                                description: `[withdrawFundsFromSellerToBank cron] Failed to withdraw balance for the proposal: ${proposalId}`
                            }
                        );

                        logger.error(
                            'Could not withdraw funds!',
                            {
                                withdrawnBalanceResponse,
                                proposal,
                            }
                        );

                        await proposalDb.update({
                            id: proposalId,
                            fundingProcessStage: FUNDING_PROCESS_STAGE.PENDING_WALLET_TRANSFER,
                        });

                        return;
                    }

                    await updateCommonReservedBalance(commonId, fundingAmount, actualAmountFromInvoices);

                    logger.info(
                        '[withdrawFundsFromSellerToBank cron] Marking proposal as completed...',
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
            )
        );
    });
