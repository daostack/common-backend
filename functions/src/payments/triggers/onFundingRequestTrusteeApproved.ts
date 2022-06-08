import * as functions from 'firebase-functions';
import { proposalsDb } from '../../proposals/db';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { IEvent } from '../../shared/interfaces/events/IEvent';
import { createSeller } from '../business/payme/payOut/createSeller';

import { sellerDb } from '../db/sellers';
import { createPayoutLog } from '../../payoutLogs/business'
import { SELLER_STATUSES } from '../../shared/enums/SELLER_STATUSES';
import { createSellerDraft } from '../business/payme/payOut/createSellerDraft';
import { FUNDING_PROCESS_STAGE } from '../../shared/enums/FUNDING_PROCESS_STAGE';

export const onFundingRequestTrusteeApproved = functions.firestore
    .document(`/${COLLECTIONS.Events}/{id}`)
    .onCreate(async (eventSnap, _context) => {
        const event = eventSnap.data() as IEvent;

        if (event.type === EVENT_TYPES.FUNDING_REQUEST_TRUSTEE_APPROVED) {

            logger.notice("Trustees approved payout docs for proposal", { proposalId: event.objectId });

            const fundProposal = await proposalsDb.getFunding(event.objectId);
            const proposerId = fundProposal.proposerId

            // check if user already has a seller
            let seller = await sellerDb.get({ userId: proposerId }, false)

            if (!seller) {
                try {
                    seller = await createSellerDraft(proposerId)
                } catch (e) {
                    createPayoutLog({
                        proposalId: event.objectId,
                        description: `[onFundingRequestTrusteeApproved] Couldnt create a seller draft`,
                        data: { fundProposal }
                    })
                }
            }

            if (seller.status === SELLER_STATUSES.DRAFT) {
                try {
                    const seller = await createSeller(proposerId)
                    createPayoutLog({
                        proposalId: event.objectId,
                        description: 'Seller created successfuly',
                        data: { seller, fundProposal }
                    })
                } catch (e) {
                    createPayoutLog({
                        proposalId: event.objectId,
                        description: 'Seller creation failed',
                        data: { proposerId, fundProposal }
                    })
                    logger.error('[onFundingRequestTrusteeApproved] An error occured when created seller', e)
                }
            }

            if (seller.status === SELLER_STATUSES.PENDING) {
                createPayoutLog({
                    proposalId: event.objectId,
                    description: 'Seller is in status pending',
                    data: { seller, fundProposal }
                })
            }

            if (seller.status === SELLER_STATUSES.REJECTED) {
                createPayoutLog({
                    proposalId: event.objectId,
                    description: 'Seller is in status rejected',
                    data: { seller, fundProposal }
                })
            }

            if (seller.status === SELLER_STATUSES.APPROVED) {
                createPayoutLog({
                    proposalId: event.objectId,
                    description: `found an ${seller.status} seller for ${proposerId}`,
                    data: { fundProposal }
                })
                await proposalsDb.update({
                    id: fundProposal.id,
                    fundingProcessStage: FUNDING_PROCESS_STAGE.PENDING_BANK_WITHDRAWAL
                })
            }
        }
    });
