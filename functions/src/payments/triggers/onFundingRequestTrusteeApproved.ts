import * as functions from 'firebase-functions';
import { RUNTIME_OPTIONS, VPC_CONNECTOR } from '../../shared/configs/RUNTIME_OPTIONS';
import { proposalsDb } from '../../proposals/db/proposals';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { IEvent } from '../../shared/interfaces/events/IEvent';
import { createSeller } from '../business/payme/payOut/createSeller';

import { sellerDb } from '../db/sellers';
import { createPayoutLog } from '../../payoutLogs/business'
import { FundsAllocation } from '../../shared/interfaces/governance/proposals/FundsAllocation';
import { SELLER_STATUSES } from '../../shared/enums/SELLER_STATUSES';
import { createSellerDraft } from '../business/payme/payOut/createSellerDraft';
import { FUNDING_ALLOCATION_STATUS } from '../../shared/enums/FUNDING_ALLOCATION_STATUS';
import { CommonError } from '../../util/errors';

export const onFundingRequestTrusteeApproved = functions.runWith({ ...RUNTIME_OPTIONS, ...VPC_CONNECTOR }).firestore
    .document(`/${COLLECTIONS.Events}/{id}`)
    .onCreate(async (eventSnap, _context) => {
        const event = eventSnap.data() as IEvent;

        if (event.type === EVENT_TYPES.FUNDING_REQUEST_TRUSTEE_APPROVED) {

            if (!event.objectId) throw new CommonError("(onFundingRequestTrusteeApproved) event.objectId not specified", event)

            if (event.type === EVENT_TYPES.FUNDING_REQUEST_TRUSTEE_APPROVED) {

                logger.notice("Trustees approved payout docs for proposal", { proposalId: event.objectId });

                const fundsAllocationProposal = await proposalsDb.get(event.objectId, true) as FundsAllocation;
                const proposerId = fundsAllocationProposal.data.args.proposerId

                // check if user already has a seller
                let seller = await sellerDb.get({ userId: proposerId }, false)

                if (!seller) {
                    try {
                        seller = await createSellerDraft(proposerId)
                    } catch (e) {
                        logger.error('[onFundingRequestTrusteeApproved] Couldnt create a seller draft', event)
                        createPayoutLog({
                            proposalId: event.objectId,
                            description: `[onFundingRequestTrusteeApproved] Couldnt create a seller draft`,
                            data: { fundsAllocationProposal }
                        })
                        return;
                    }
                }

                if (seller.status === SELLER_STATUSES.DRAFT) {
                    try {
                        const seller = await createSeller(proposerId)
                        createPayoutLog({
                            proposalId: event.objectId,
                            description: 'Seller created successfuly',
                            data: { seller, fundsAllocationProposal }
                        })
                    } catch (e) {
                        createPayoutLog({
                            proposalId: event.objectId,
                            description: 'Seller creation failed',
                            data: { proposerId, fundsAllocationProposal }
                        })
                        logger.error('[onFundingRequestTrusteeApproved] An error occured when created seller', e)
                    }
                }

                if (seller.status === SELLER_STATUSES.PENDING) {
                    createPayoutLog({
                        proposalId: event.objectId,
                        description: 'Seller is in status pending',
                        data: { seller, fundsAllocationProposal }
                    })
                }

                if (seller.status === SELLER_STATUSES.REJECTED) {
                    createPayoutLog({
                        proposalId: event.objectId,
                        description: 'Seller is in status rejected',
                        data: { seller, fundsAllocationProposal }
                    })
                }

                if (seller.status === SELLER_STATUSES.APPROVED) {
                    createPayoutLog({
                        proposalId: event.objectId,
                        description: `found an ${seller.status} seller for ${proposerId}`,
                        data: { fundsAllocationProposal }
                    })
                    await proposalsDb.update(
                        event.objectId,
                        {
                            data: {
                                tracker: {
                                    status: FUNDING_ALLOCATION_STATUS.PENDING_BANK_WITHDRAWAL
                                }
                            }
                        })
                }
            }
        }
    });
