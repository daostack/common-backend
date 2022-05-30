import * as functions from 'firebase-functions';

import { ProposalsCollection, proposalsDb } from '../../../proposals/db';
import { FUNDING_ALLOCATION_STATUS } from '../../../shared/enums/FUNDING_ALLOCATION_STATUS';

import { COLLECTIONS } from '../../../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { IEvent } from '../../../shared/interfaces/events/IEvent';
import { PROPOSALS, PROPOSAL_STATE } from '../../../shared/enums/governance/PROPOSALS';
import { sellerDb } from '../../db/sellers';

export const onPaymeSellerValidationApproved = functions.firestore
    .document(`/${COLLECTIONS.Events}/{id}`)
    .onCreate(async (eventSnap, _context) => {
        const event = eventSnap.data() as IEvent;

        if (event.type === EVENT_TYPES.PAYME_SELLER_VALIDATION_APPROVED) {

            logger.notice("Seller was approved for user! attempting to finalize proposals", { proposalId: event.objectId });

            const { paymeSellerId, userId } = await sellerDb.get({ sellerId: event.objectId });

            const fundingProposals = await ProposalsCollection
                .where('type', '==', PROPOSALS.FUNDS_ALLOCATION)
                .where('state', '==', PROPOSAL_STATE.PASSED)
                .where('proposerId', '==', userId)
                .where('data.tracker.status', '==', FUNDING_ALLOCATION_STATUS.PENDING_SELLER_APPROVAL)
                .get();

            if (fundingProposals.empty) {
                logger.notice('could not find funding proposals to continue!', { userId, paymeSellerId });
                return
            }

            await Promise.all(fundingProposals.docs.map(async proposal => {

                await proposalsDb.update(
                    proposal.id,
                    {
                        data: {
                            tracker: {
                                status: FUNDING_ALLOCATION_STATUS.PENDING_BANK_WITHDRAWAL
                            }
                        }
                    })

            }))
        }
    });
