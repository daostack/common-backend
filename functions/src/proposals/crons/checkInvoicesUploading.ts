import * as functions from "firebase-functions";
import { ProposalsCollection } from "../../proposals/database";
import { FUNDING_REQUEST_STATE } from "../../shared/enums/FUNDING_REQUEST_STATE";
import { PROPOSAL_TYPES } from "../../shared/enums/PROPOSAL_TYPES";
import { PROPOSAL_FUNDING_STATE } from "../../shared/enums/PROPOSAL_FUNDING_STATE";
import { FUNDING_PROCESS_STAGE } from "../../shared/enums/FUNDING_PROCESS_STAGE";
import { EVENT_TYPES } from "../../shared/enums/EVENT_TYPES";
import { createEvent } from "../../util/db/eventDbService";

export const checkInvoicesUploading = functions.pubsub
  .schedule("0 15 * * 0") //once a week on Sundays, 15:00 (4 runs/email total)
  .onRun(async () => {
    logger.info(
      "[checkInvoicesUploading cron] Checking if any approved funding proposals without uploaded invoices exists (to notify a proposers)..."
    );

    const passedFundingProposalsWithoutInvoices = (
      await ProposalsCollection.where(
        "type",
        "==",
        PROPOSAL_TYPES.FUNDING_REQUEST
      )
        .where("state", "==", FUNDING_REQUEST_STATE.PASSED)
        .where("fundingState", "==", PROPOSAL_FUNDING_STATE.IN_PROGRESS)
        .where(
          "fundingProcessStage",
          "==",
          FUNDING_PROCESS_STAGE.PENDING_INVOICE_UPLOAD
        )
        .get()
    ).docs.map((item) => item.data());

    if (passedFundingProposalsWithoutInvoices.length === 0) {
      logger.info(
        "[checkInvoicesUploading cron] All the approved funding proposals have a related invoices."
      );

      return;
    }

    logger.info(
      "[checkInvoicesUploading cron] Notifying a proposers about their haven't uploaded invoice docs..."
    );

    //dispatch the corresponding event
    await createEvent({
      objectIds: passedFundingProposalsWithoutInvoices.map(
        (proposal) => proposal.id
      ),
      type: EVENT_TYPES.FUNDING_REQUEST_INVOICES_NOT_UPLOADED,
    });
  });
