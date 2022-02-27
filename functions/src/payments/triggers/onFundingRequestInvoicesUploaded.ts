import * as functions from 'firebase-functions';
import { proposalDb } from '../../proposals/database';
import { FUNDING_PROCESS_STAGE } from '../../shared/enums/FUNDING_PROCESS_STAGE';

import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { IEvent } from '../../shared/interfaces/IEvent';


export const onFundingRequestInvoicesUploaded = functions.firestore
    .document(`/${COLLECTIONS.Events}/{id}`)
    .onCreate(async (eventSnap, _context) => {
        const event = eventSnap.data() as IEvent;

        // payoutlog - invoices uploaded - save url of uploaded invoices., note that the event objectid is the proposal id.

        if (event.type === EVENT_TYPES.FUNDING_REQUEST_INVOICES_UPLOADED) {
            await proposalDb.update({
                id: event.objectId,
                fundingProcessStage: FUNDING_PROCESS_STAGE.PENDING_INVOICE_APPROVAL
            })
        }
    });
