import * as functions from "firebase-functions";
import { ProposalsCollection } from "../db/proposals/ProposalsCollection";
import {
  FUNDING_ALLOCATION_STATUS,
  EVENT_TYPES,
  PROPOSALS,
  PROPOSAL_STATE,
} from "../../shared/enums";
import { createEvent } from "../../util/db";
import { FundsAllocation } from "../../shared/interfaces";
import { env } from "../../shared/configs";

export const checkInvoicesUploading = functions
  .region(...env.functions.defaultRegion)
  .pubsub.schedule("0 15 * * 0") //once a week on Sundays, 15:00 (4 runs/email total)
  .onRun(async () => {
    logger.info(
      "[checkInvoicesUploading cron] Checking if any approved funding proposals without uploaded invoices exists (to notify a proposers)..."
    );

    const passedFundingProposalsWithoutInvoices: FundsAllocation[] = (
      await ProposalsCollection.where("type", "==", PROPOSALS.FUNDS_ALLOCATION)
        .where("state", "==", PROPOSAL_STATE.PASSED)
        .where(
          "data.tracker.status",
          "==",
          FUNDING_ALLOCATION_STATUS.PENDING_INVOICE_UPLOAD
        )
        .get()
    ).docs.map((proposal) => proposal.data() as FundsAllocation);

    if (passedFundingProposalsWithoutInvoices.length === 0) {
      logger.info(
        "[checkInvoicesUploading cron] All the approved funding proposals have related invoices."
      );

      return;
    }

    logger.info(
      "[checkInvoicesUploading cron] Notifying a proposers about their haven't uploaded invoice docs..."
    );

    await createEvent({
      objectIds: passedFundingProposalsWithoutInvoices.map(
        (proposal) => proposal.id
      ),
      type: EVENT_TYPES.FUNDING_REQUEST_INVOICES_NOT_UPLOADED,
    });
  });
