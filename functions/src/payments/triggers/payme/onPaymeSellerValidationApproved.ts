import * as functions from 'firebase-functions';
import { RUNTIME_OPTIONS } from '../../../shared/configs';
import { proposalsDb } from '../../../proposals/db/proposals';
import { ProposalsCollection } from '../../../proposals/db/proposals/ProposalsCollection';
import { FUNDING_ALLOCATION_STATUS , COLLECTIONS , EVENT_TYPES , PROPOSALS, PROPOSAL_STATE } from '../../../shared/enums';

import { IEvent , FundsAllocation , Proposal } from '../../../shared/interfaces';
import { sellerDb } from '../../db/sellers';
import { genericWhere } from '../../../util/db';

export const onPaymeSellerValidationApproved = functions.runWith({ ...RUNTIME_OPTIONS }).firestore
    .document(`/${COLLECTIONS.Events}/{id}`)
    .onCreate(async (eventSnap, _context) => {
        const event = eventSnap.data() as IEvent;

        if (event.type === EVENT_TYPES.PAYME_SELLER_VALIDATION_APPROVED) {

            logger.notice("Seller was approved for user! attempting to finalize proposals", { proposalId: event.objectId });

            const { paymeSellerId, userId } = await sellerDb.get({ sellerId: event.objectId }, true);

            const fundingProposals = (await genericWhere<Proposal>(ProposalsCollection, {
                data: {
                    args: {
                        proposerId: userId
                    },
                    tracker: {
                        status: FUNDING_ALLOCATION_STATUS.PENDING_SELLER_APPROVAL
                    }
                },
                type: PROPOSALS.FUNDS_ALLOCATION,
                state: PROPOSAL_STATE.PASSED
            }) as FundsAllocation[])
                .concat(await genericWhere<Proposal>(ProposalsCollection, {
                    data: {
                        args: {
                            otherMemberId: userId
                        },
                        tracker: {
                            status: FUNDING_ALLOCATION_STATUS.PENDING_SELLER_APPROVAL
                        }
                    }
                }) as FundsAllocation[])


            if (!fundingProposals.length) {
                logger.notice('could not find funding proposals to continue!', { userId, paymeSellerId });
                return
            }

            await Promise.all(fundingProposals.map(async proposal => {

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
