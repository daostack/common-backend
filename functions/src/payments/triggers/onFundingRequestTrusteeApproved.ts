import * as functions from 'firebase-functions';
import { proposalDb } from '../../proposals/database';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { IEvent } from '../../shared/interfaces/IEvent';
import { createSeller } from '../business/payme/payOut/createSeller';

import { ISeller } from '../../shared/interfaces/payments/payme/ISeller';
import { sellerDb } from '../db/sellers';
import { createEvent } from '../../util/db/eventDbService';

export const onFundingRequestTrusteeApproved = functions.firestore
    .document(`/${COLLECTIONS.Events}/{id}`)
    .onCreate(async (eventSnap, context) => {
        const event = eventSnap.data() as IEvent;

        if (event.type === EVENT_TYPES.FUNDING_REQUEST_TRUSTEE_APPROVED) {

            logger.notice("Trustees approved payout docs for proposal! creating seller...", { proposalId: event.objectId });

            const { proposerId } = await proposalDb.getFundingRequest(event.objectId);

            // check if user already has a seller
            let seller : ISeller = await sellerDb.get( { userId: proposerId }, false )
            if ( seller ) {
                // if seller is pending - do nothing, if approved - fire event
                if ( seller.status == 'approved' ) {
                    await createEvent({
                        objectId: seller.id,
                        type: EVENT_TYPES.PAYME_SELLER_VALIDATION_APPROVED
                    });
                }
            } else {
              // create new seller
              await createSeller(proposerId)
            }
        }
    });
