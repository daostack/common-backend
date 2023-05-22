import * as functions from 'firebase-functions';
import { RUNTIME_OPTIONS } from '../../shared/configs';
import { proposalsDb } from '../../proposals/db/proposals';
import { FUNDING_ALLOCATION_STATUS , COLLECTIONS , EVENT_TYPES } from '../../shared/enums';

import { IEvent } from '../../shared/interfaces';

export const onFundingRequestInvoicesUploaded = functions.runWith({ ...RUNTIME_OPTIONS }).firestore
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
            logger.notice({ proposalId: event.objectId, description: 'Invoices Uploaded', data: { proposal } })
        }
    });
