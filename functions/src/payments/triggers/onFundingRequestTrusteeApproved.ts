import * as functions from 'firebase-functions';
import { proposalDb } from '../../proposals/database';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { IEvent } from '../../shared/interfaces/IEvent';
import { createSeller } from '../business/payme/payOut/createSeller';

import { ISeller } from '../../shared/interfaces/payments/payme/ISeller';
import { sellerDb } from '../db/sellers';
import { createEvent } from '../../util/db/eventDbService';
import { createPayoutLog } from '../../payoutLogs/business'

export const onFundingRequestTrusteeApproved = functions.firestore
    .document(`/${COLLECTIONS.Events}/{id}`)
    .onCreate(async (eventSnap, _context) => {
        const event = eventSnap.data() as IEvent;

        if (event.type === EVENT_TYPES.FUNDING_REQUEST_TRUSTEE_APPROVED) {

            logger.notice("Trustees approved payout docs for proposal!", { proposalId: event.objectId });

            const { proposerId } = await proposalDb.getFundingRequest(event.objectId);

            // check if user already has a seller
            let seller: ISeller = await sellerDb.get({ userId: proposerId }, false)
            if (seller?.status == 'approved') {
                
                await createEvent({
                    objectId: seller.id,
                    type: EVENT_TYPES.PAYME_SELLER_VALIDATION_APPROVED
                });
                createPayoutLog( { proposalId: event.objectId, description: 'Seller approved' } )

            } else {

                createPayoutLog( { proposalId: event.objectId, description: 'Trying to create a new seller' } )

                // create new seller
                await createSeller(proposerId)

                createPayoutLog( { proposalId: event.objectId, description: 'Seller created successfuly' } )
                
            }
        }
    });
