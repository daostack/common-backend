import * as functions from 'firebase-functions';
import { proposalDb } from '../../../proposals/database';
import { FUNDING_PROCESS_STAGE } from '../../../shared/enums/FUNDING_PROCESS_STAGE';

import { COLLECTIONS } from '../../../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { IEvent } from '../../../shared/interfaces/IEvent';
import { PROPOSAL_FUNDING_STATE } from '../../../shared/enums/PROPOSAL_FUNDING_STATE';
import { transferFunds } from '../../business/payme/payOut/transferFunds';
import { sellerDb } from '../../db/sellers';
import { getTrusteeStoreKey } from '../../providers/payme/utils';
import { withdrawBalance } from '../../business/payme/payOut/withdrawBalance';
import { updateCommonReservedBalance } from '../../../common/business/updateCommonReservedBalance';


export const onPaymeSellerValidationApproved = functions.firestore
    .document(`/${COLLECTIONS.Events}/{id}`)
    .onCreate(async (eventSnap, context) => {
        const event = eventSnap.data() as IEvent;

        if (event.type === EVENT_TYPES.PAYME_SELLER_VALIDATION_APPROVED) {

            logger.notice("Seller was approved for user! transferring funds to seller and withdrawing...", { proposalId: event.objectId });

            /**
             * PAYME_SELLER_VALIDATION_APPROVED returns as event.objectId the seller id,
             * that means that I need to find all open funding proposals for the user that have passed funding, 
             * and for each run the proccess below.
             * 
             * another option is to insert seller Id into the proposal, and query all proposals by seller Id, but it's still the same solution...
             * need to resolve every proposal that returns in that stage
             *
             */

            const { proposerId, fundingRequest: { amount }, commonId } = await proposalDb.getFundingRequest(event.objectId);

            const { paymeSellerId } = await sellerDb.get({ userId: proposerId })

            // this is optimistic atm, need to add error handlers along the way
            await transferFunds({
                fromSeller: await getTrusteeStoreKey(),
                toSeller: paymeSellerId,
                amount
            })

            await withdrawBalance(proposerId);

            await updateCommonReservedBalance(commonId, amount);

            await proposalDb.update({
                id: event.objectId,
                fundingProcessStage: FUNDING_PROCESS_STAGE.COMPLETED,
                fundingState: PROPOSAL_FUNDING_STATE.FUNDED
            })

        }
    });
