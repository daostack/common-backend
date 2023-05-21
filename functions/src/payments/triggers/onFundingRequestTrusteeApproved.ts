import * as functions from 'firebase-functions';
import { RUNTIME_OPTIONS } from '../../shared/configs';
import { proposalsDb } from '../../proposals/db/proposals';
import { COLLECTIONS , EVENT_TYPES , SELLER_STATUSES , FUNDING_ALLOCATION_STATUS } from '../../shared/enums';
import { IEvent , FundsAllocation } from '../../shared/interfaces';
import { createSeller } from '../business/payme/payOut/createSeller';

import { sellerDb } from '../db/sellers';
import { createSellerDraft } from '../business/payme/payOut/createSellerDraft';
import { CommonError } from '../../util/errors';

export const onFundingRequestTrusteeApproved = functions.runWith({ ...RUNTIME_OPTIONS }).firestore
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
                        logger.error({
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
                        logger.notice({
                            proposalId: event.objectId,
                            description: 'Seller created successfuly',
                            data: { seller, fundsAllocationProposal }
                        })
                    } catch (e) {
                        logger.error({
                            proposalId: event.objectId,
                            description: 'Seller creation failed',
                            data: { proposerId, fundsAllocationProposal }
                        })
                        logger.error('[onFundingRequestTrusteeApproved] An error occured when created seller', e)
                    }
                }

                if (seller.status === SELLER_STATUSES.PENDING) {
                    logger.notice({
                        proposalId: event.objectId,
                        description: 'Seller is in status pending',
                        data: { seller, fundsAllocationProposal }
                    })
                }

                if (seller.status === SELLER_STATUSES.REJECTED) {
                    logger.notice({
                        proposalId: event.objectId,
                        description: 'Seller is in status rejected',
                        data: { seller, fundsAllocationProposal }
                    })
                }

                if (seller.status === SELLER_STATUSES.APPROVED) {
                    logger.notice({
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
