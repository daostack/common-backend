import * as functions from 'firebase-functions';
import { Timestamp } from 'firebase-admin/firestore';
import { VPC_CONNECTOR } from '../../shared/configs/RUNTIME_OPTIONS';
import { redlock } from '../../util/redis';
import { RedlockAbortSignal } from 'redlock';

import { proposalsDb } from '../db/proposals';
import { FUNDING_ALLOCATION_STATUS } from '../../shared/enums/FUNDING_ALLOCATION_STATUS';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { FundsAllocation } from '../../shared/interfaces/governance/proposals/FundsAllocation';
import { createPayoutLog } from '../../payoutLogs/business';
import { withdrawBalance } from '../../payments/business/payme/payOut/withdrawBalance';
import { createEvent } from '../../util/db/eventDbService';
import { genericWhere } from '../../util/db/genericWhere';
import { Proposal } from '../../shared/interfaces/proposals/Proposal';
import { ProposalsCollection } from '../db/proposals/ProposalsCollection';
import { sellerDb } from '../../payments/db/sellers';
import { getSellers } from '../../payments/providers/payme/payOut/getSellers';
import { transferFunds } from '../../payments/business/payme/payOut/transferFunds';
import { getTrusteeStoreKey } from '../../payments/providers/payme/utils';
import { CommonError, PaymentError } from '../../util/errors';
import { SELLER_STATUSES } from '../../shared/enums/SELLER_STATUSES';
import { PROPOSALS, PROPOSAL_STATE } from '../../shared/enums/governance/PROPOSALS';
import { removeReserve } from '../../commons/business/balance/removeReserve';
import { addBalance } from '../../commons/business/balance/addBalance';
import { ALLOCATE_FUNDS_TO } from '../../shared/schemas/governance/fundsAllocation';
import { CURRENCIES } from '../../shared/enums/CURRENCIES';


export const withdrawFundsFromSellerToBank = functions.runWith(VPC_CONNECTOR).pubsub
    .schedule('*/15 * * * *') // every 15 minutes
    .onRun(async () => {

        const pendingBankWithdrawalProposals = await genericWhere<Proposal>(ProposalsCollection,
            {
                type: PROPOSALS.FUNDS_ALLOCATION,
                data: { tracker: { status: FUNDING_ALLOCATION_STATUS.PENDING_BANK_WITHDRAWAL } }
            }) as FundsAllocation[]

        for await (const proposal of pendingBankWithdrawalProposals) {
            const {
                id: proposalId,
                data: {
                    args: {
                        to,
                        commonId,
                        amount: fundingAmount
                    },
                    legal: {
                        totalInvoicesAmount
                    }
                }
            } = proposal;

            if (!totalInvoicesAmount || totalInvoicesAmount.amount <= 0) throw new CommonError("(withdrawFundsFromSellerToBank) totalInvoicesAmount not defined!", proposal)

            let userId: string;

            if (to === ALLOCATE_FUNDS_TO.otherMember && proposal.data.args.otherMemberId) userId = proposal.data.args.otherMemberId
            else if (to === ALLOCATE_FUNDS_TO.proposer && proposal.data.args.proposerId) userId = proposal.data.args.proposerId
            else throw new CommonError("userId is not defined for withdrawal pending proposal", proposal)

            const seller = await sellerDb.get({ userId }, true)

            await redlock.using([seller.id], 5000, async (signal: RedlockAbortSignal) => {

                const {
                    seller_approved, seller_wallets: { ILS: { wallet_total } }
                } = (await getSellers({ seller_payme_id: [seller.paymeSellerId] })).items[0]

                if (seller_approved) {

                    if (seller.status !== SELLER_STATUSES.APPROVED) {
                        await sellerDb.update({ status: SELLER_STATUSES.APPROVED }, userId)
                    }

                    if (wallet_total) {
                        logger.notice('found money in seller wallet, transferring back to trustee', seller)
                        try {
                            await transferFunds({ fromSeller: seller.paymeSellerId, toSeller: await getTrusteeStoreKey(), totalInvoicesAmount: { amount: wallet_total, currency: CURRENCIES.ILS } })
                        } catch (e) {
                            throw new PaymentError('Couldnt transfer unused funds to trustees from seller, aborting', { seller, proposal })
                        }
                    }

                    try {
                        const transferFundsRequest = {
                            fromSeller: await getTrusteeStoreKey(),
                            toSeller: seller.paymeSellerId,
                            totalInvoicesAmount,
                        }

                        await transferFunds(transferFundsRequest)

                    } catch (e) {
                        throw new PaymentError('Couldnt transfer unused funds to seller, aborting', { seller, proposal })
                    }

                    try {
                        const withdrawnBalanceResponse = await withdrawBalance(userId);

                        if (withdrawnBalanceResponse === true) {
                            await createPayoutLog(
                                {
                                    proposalId,
                                    description: `[withdrawFundsFromSellerToBank cron] Successfully withdrawn balance for the proposal: ${proposalId}`,
                                    data: proposal
                                }
                            );

                            await removeReserve({ commonId, amount: fundingAmount })

                            if (fundingAmount.amount - totalInvoicesAmount.amount > 0) {
                                await addBalance({ commonId, amount: { amount: fundingAmount.amount - totalInvoicesAmount.amount, currency: CURRENCIES.ILS } })
                            }

                            logger.info(
                                '[withdrawFundsFromSellerToBank cron] Marking proposal as completed...',
                                proposal
                            );

                            await proposalsDb.update(proposalId,
                                {
                                    state: PROPOSAL_STATE.COMPLETED,
                                    data: {
                                        tracker: {
                                            status: FUNDING_ALLOCATION_STATUS.COMPLETED,
                                            withdrawnAt: Timestamp.now()
                                        }
                                    }
                                }
                            ) as FundsAllocation;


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

                            throw new PaymentError('withdraw funds from seller, aborting', { withdrawnBalanceResponse, seller, proposal })

                        }

                    } catch (e) {
                        await transferFunds({ fromSeller: seller.paymeSellerId, toSeller: await getTrusteeStoreKey(), totalInvoicesAmount })
                        throw new PaymentError('withdraw funds from seller, aborting', { seller, proposal, e })
                    }

                } else {
                    logger.notice('seller not approved, reverting stage to pending seller approval', { proposal })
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

                if (signal.aborted) throw signal.error
            })
        }
    })
