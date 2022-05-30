import * as functions from 'firebase-functions';

import { ProposalsCollection, proposalsDb } from '../../../proposals/db';
import { FUNDING_PROCESS_STAGE } from '../../../shared/enums/FUNDING_PROCESS_STAGE';

import { COLLECTIONS } from '../../../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { PROPOSAL_TYPES } from '../../../shared/enums/PROPOSAL_TYPES';
import { IEvent } from '../../../shared/interfaces/events/IEvent';
import { PROPOSAL_FUNDING_STATE } from '../../../shared/enums/PROPOSAL_FUNDING_STATE';
import { sellerDb } from '../../db/sellers';
import { FUNDING_REQUEST_STATE } from '../../../shared/enums/FUNDING_REQUEST_STATE';

export const onPaymeSellerValidationApproved = functions.firestore
    .document(`/${COLLECTIONS.Events}/{id}`)
    .onCreate(async (eventSnap, _context) => {
        const event = eventSnap.data() as IEvent;

        if (event.type === EVENT_TYPES.PAYME_SELLER_VALIDATION_APPROVED) {

            logger.notice("Seller was approved for user! attempting to finalize proposals", { proposalId: event.objectId });

            const { paymeSellerId, userId } = await sellerDb.get({ sellerId: event.objectId });

            const fundingProposals = await ProposalsCollection
                .where('type', '==', PROPOSAL_TYPES.FUNDING_REQUEST)
                .where('state', '==', FUNDING_REQUEST_STATE.PASSED)
                .where('fundingState', '==', PROPOSAL_FUNDING_STATE.IN_PROGRESS)
                .where('proposerId', '==', userId)
                .where('fundingProcessStage', '==', FUNDING_PROCESS_STAGE.PENDING_SELLER_APPROVAL)
                .get();

            if (fundingProposals.empty) {
                logger.notice('could not find funding proposals to continue!', { userId, paymeSellerId });
                return
            }

            await Promise.all(fundingProposals.docs.map(async proposal => {
                await proposalsDb.update({
                    id: proposal.id,
                    fundingProcessStage: FUNDING_PROCESS_STAGE.PENDING_BANK_WITHDRAWAL,
                })
            }))
        }
    });
