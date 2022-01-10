import * as functions from 'firebase-functions';
import { proposalDb } from '../../proposals/database';
import { FUNDING_PROCESS_STAGE } from '../../shared/enums/FUNDING_PROCESS_STAGE';

import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { IEvent } from '../../shared/interfaces/IEvent';


export const onFundingRequestTrusteeRejected = functions.firestore
    .document(`/${COLLECTIONS.Events}/{id}`)
    .onCreate(async (eventSnap, context) => {
        const event = eventSnap.data() as IEvent;

        if (event.type === EVENT_TYPES.FUNDING_REQUEST_TRUSTEE_REJECTED) {

            logger.notice("Trustees rejected payout docs for proposal! deleting the docs...", { proposalId: event.objectId });

            await proposalDb.update({
                id: event.objectId,
                fundingProcessStage: FUNDING_PROCESS_STAGE.PENDING_INVOICE_UPLOAD,
                payoutDocs: [],
                payoutDocsComment: ''
            })

        }
    });
