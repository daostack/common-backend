import * as functions from 'firebase-functions';
import { proposalsDb } from '../../proposals/db';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { IEvent } from '../../shared/interfaces/events/IEvent';
import { createSeller } from '../business/payme/payOut/createSeller';

import { ISeller } from '../../shared/interfaces/payments/payme/ISeller';
import { sellerDb } from '../db/sellers';
import { createEvent } from '../../util/db/eventDbService';
import { createPayoutLog } from '../../payoutLogs/business'
import { FundsAllocation } from '../../shared/interfaces/governance/proposals/FundsAllocation';

export const onFundingRequestTrusteeApproved = functions.firestore
    .document(`/${COLLECTIONS.Events}/{id}`)
    .onCreate(async (eventSnap, _context) => {
        const event = eventSnap.data() as IEvent;

        if (event.type === EVENT_TYPES.FUNDING_REQUEST_TRUSTEE_APPROVED) {

            logger.notice("Trustees approved payout docs for proposal!", { proposalId: event.objectId });

            const fundsAllocationProposal = await proposalsDb.get(event.objectId) as FundsAllocation;
            const proposerId = fundsAllocationProposal.data.args.proposerId

            // check if user already has a seller
            const seller: ISeller = await sellerDb.get({ userId: proposerId }, false)
            if (seller?.status == 'approved') {

                createPayoutLog({ proposalId: event.objectId, description: `found an approved seller for ${proposerId}`, data: { fundsAllocationProposal } })
                await createEvent({
                    objectId: seller.id,
                    type: EVENT_TYPES.PAYME_SELLER_VALIDATION_APPROVED
                });

            } else {

                createPayoutLog({ proposalId: event.objectId, description: 'Trying to create a new seller', data: { fundsAllocationProposal } })

                // create new seller
                try {
                    const seller = await createSeller(proposerId)
                    createPayoutLog({ proposalId: event.objectId, description: 'Seller created successfuly', data: { seller } })
                } catch (e) {
                    createPayoutLog({ proposalId: event.objectId, description: 'Seller creation failed', data: { proposerId } })
                }


            }
        }
    });
