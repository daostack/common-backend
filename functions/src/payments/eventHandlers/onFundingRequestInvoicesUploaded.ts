import { proposalsDb } from '../../proposals/db/proposals'
import { FUNDING_ALLOCATION_STATUS, EVENT_TYPES } from '../../shared/enums'

import { IEvent } from '../../shared/interfaces'

export const onFundingRequestInvoicesUploaded = async (
    event: Omit<IEvent, 'type'> & { type: EVENT_TYPES.FUNDING_REQUEST_INVOICES_UPLOADED }
) => {
    if (event.objectId) {
        const proposal = await proposalsDb.update(event.objectId, {
            data: {
                tracker: {
                    status: FUNDING_ALLOCATION_STATUS.PENDING_INVOICE_APPROVAL,
                },
            },
        })
        logger.notice({ proposalId: event.objectId, description: 'Invoices Uploaded', data: { proposal } })
    }
}
