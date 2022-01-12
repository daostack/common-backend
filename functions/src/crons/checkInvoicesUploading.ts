import * as functions from 'firebase-functions';
import { proposalDb } from '../proposals/database';
import { FUNDING_REQUEST_STATE } from '../shared/enums/FUNDING_REQUEST_STATE';
import { PROPOSAL_TYPES } from '../shared/enums/PROPOSAL_TYPES';
import { PROPOSAL_FUNDING_STATE } from '../shared/enums/PROPOSAL_FUNDING_STATE';
import { FUNDING_PROCESS_STAGE } from '../shared/enums/FUNDING_PROCESS_STAGE';
import { EVENT_TYPES } from '../shared/enums/EVENT_TYPES';
import { createEvent } from '../util/db/eventDbService';

export const checkInvoicesUploading = functions.pubsub
.schedule('0 */3 * * *')
.onRun(async () => {
  logger.info('[checkInvoicesUploading cron]Checking if any approved funding proposals without uploaded invoices exists (to notify a proposers)');
    const passedFundingProposalsWithoutInvoices = await proposalDb.getMany({
        type: PROPOSAL_TYPES.FUNDING_REQUEST,
        state: FUNDING_REQUEST_STATE.PASSED,
        fundingState: PROPOSAL_FUNDING_STATE.IN_PROGRESS,
        fundingProcessStage: FUNDING_PROCESS_STAGE.PENDING_INVOICE_UPLOAD
    });

    if (passedFundingProposalsWithoutInvoices.length === 0) {
        logger.info('[checkInvoicesUploading cron] All the approved funding proposals have a related invoices.');

        return;
    }

    logger.info('[checkInvoicesUploading cron] Notifying proposers about their haven\'t uploaded invoice docs.');

    //dispatch the corresponding event
    await createEvent({
        objectIds: passedFundingProposalsWithoutInvoices
                    .map(proposal => proposal.id),
        type: EVENT_TYPES.FUNDING_REQUEST_INVOICES_NOT_UPLOADED
    });

});
