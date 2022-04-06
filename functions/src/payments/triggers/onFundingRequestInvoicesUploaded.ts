import * as functions from 'firebase-functions';
import { proposalsDb } from '../../proposals/db';
import { FUNDING_PROCESS_STAGE } from '../../shared/enums/FUNDING_PROCESS_STAGE';

import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { IEvent } from '../../shared/interfaces/events/IEvent';
import { createPayoutLog } from '../../payoutLogs/business'

export const onFundingRequestInvoicesUploaded = functions.firestore
    .document(`/${COLLECTIONS.Events}/{id}`)
    .onCreate(async (eventSnap, _context) => {
        const event = eventSnap.data() as IEvent;
        if (event.type === EVENT_TYPES.FUNDING_REQUEST_INVOICES_UPLOADED) {
            let proposal = await proposalsDb.update({
                id: event.objectId,
                fundingProcessStage: FUNDING_PROCESS_STAGE.PENDING_INVOICE_APPROVAL
            })
            createPayoutLog( { proposalId: event.objectId, description: 'Invoices Uploaded', data: { proposal } } )
        }
    });
