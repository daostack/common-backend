import * as functions from 'firebase-functions';
import { RUNTIME_OPTIONS, VPC_CONNECTOR } from '../../shared/configs/RUNTIME_OPTIONS';
import { proposalsDb } from '../../proposals/db/proposals';
import { FUNDING_ALLOCATION_STATUS } from '../../shared/enums/FUNDING_ALLOCATION_STATUS';

import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { IEvent } from '../../shared/interfaces/events/IEvent';
import { createPayoutLog } from '../../payoutLogs/business'

export const onFundingRequestInvoicesUploaded = functions.runWith({ ...RUNTIME_OPTIONS, ...VPC_CONNECTOR }).firestore
    .document(`/${COLLECTIONS.Events}/{id}`)
    .onCreate(async (eventSnap, _context) => {
        const event = eventSnap.data() as IEvent;
        if (event.type === EVENT_TYPES.FUNDING_REQUEST_INVOICES_UPLOADED && event.objectId) {
            const proposal = await proposalsDb.update(
                event.objectId,
                {
                    data: {
                        tracker: {
                            status: FUNDING_ALLOCATION_STATUS.PENDING_INVOICE_APPROVAL
                        }
                    }
                })
            createPayoutLog({ proposalId: event.objectId, description: 'Invoices Uploaded', data: { proposal } })
        }
    });
