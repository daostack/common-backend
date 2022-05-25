import * as functions from 'firebase-functions';

import { FUNDING_PROCESS_STAGE } from '../../shared/enums/FUNDING_PROCESS_STAGE';
import { IFundingRequestProposal } from '../../shared/interfaces/proposals/IFundingRequestProposal';
import { proposalsDb } from '../db';
import { sellerDb } from '../../payments/db/sellers';
import { transferFunds } from '../../payments/business/payme/payOut/transferFunds';
import { getTrusteeStoreKey } from '../../payments/providers/payme/utils';
import { createPayoutLog } from '../../payoutLogs/business';


export const transferFundsToWalletsPayme = functions.pubsub
    .schedule('*/10 * * * *') // every 10 minutes
    .onRun(async () => {
        const pendingWalletTransferProposals = await proposalsDb.getMany(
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
                        actualAmountFromInvoices
                    } = proposal;

                    const seller = await sellerDb.get({ userId: proposerId });
                    const paymeSellerId = seller.paymeSellerId

                    const tramsferFundsRequest = {
                        fromSeller: await getTrusteeStoreKey(),
                        toSeller: paymeSellerId,
                        actualAmountFromInvoices,
                    }

                    await createPayoutLog(
                        {
                            proposalId,
                            description: `[transferFundsToWalletsPayme cron] Trying to transfer funds for the proposal: ${proposalId}`,
                            data: { proposal, seller, tramsferFundsRequest }
                        }
                    );

                    const transferFundsResponse = await transferFunds(tramsferFundsRequest);

                    if (transferFundsResponse === true) {
                        await createPayoutLog(
                            {
                                proposalId,
                                description: `[transferFundsToWalletsPayme cron] Successfully transferred funds for the proposal: ${proposalId}`,
                                data: { transferFundsResponse }
                            }
                        );

                        await proposalsDb.update({
                            id: proposalId,
                            fundingProcessStage: FUNDING_PROCESS_STAGE.PENDING_BANK_WITHDRAWAL,
                        })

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
