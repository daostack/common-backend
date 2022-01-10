import * as functions from 'firebase-functions';
import { proposalDb } from '../../proposals/database';
import { FUNDING_PROCESS_STAGE } from '../../shared/enums/FUNDING_PROCESS_STAGE';

import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { IEvent } from '../../shared/interfaces/IEvent';
import { createSeller } from '../business/payme/payOut/createSeller';


export const onFundingRequestTrusteeApproved = functions.firestore
    .document(`/${COLLECTIONS.Events}/{id}`)
    .onCreate(async (eventSnap, context) => {
        const event = eventSnap.data() as IEvent;

        if (event.type === EVENT_TYPES.FUNDING_REQUEST_TRUSTEE_APPROVED) {

            logger.notice("Trustees approved payout docs for proposal! creating seller...", { proposalId: event.objectId });
            
            const { proposerId } = await proposalDb.getFundingRequest(event.objectId);

            await createSeller(proposerId)

            await proposalDb.update({
                id: event.objectId,
                fundingProcessStage: FUNDING_PROCESS_STAGE.FUNDS_TRANSFER_IN_PROGRESS
            })

        }
    });
