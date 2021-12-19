import * as functions from 'firebase-functions';

import { updateCommonBalance } from '../../common/business/updateCommonBalance';
import { addCommonMemberByProposalId } from '../../common/business/addCommonMember';

import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { IEvent } from '../../shared/interfaces/IEvent';
import { createSubscription } from '../../subscriptions/business';
import { createEvent } from '../../util/db/eventDbService';
import { fundProposal } from '../business/fundProposal';
import { proposalDb } from '../database';

import { chargeBuyerTokenOneTime } from '../../payments/business/payme/payin/chargeBuyerTokenOneTime';
import { PAYMENT_STATUSES } from 'functions/src/shared/enums/PAYMENT_STATUSES';
import { CommonError } from 'functions/src/util/errors';

export const onProposalApproved = functions.firestore
  .document(`/${COLLECTIONS.Events}/{id}`)
  .onCreate(async (eventSnap, context) => {
    const event = eventSnap.data() as IEvent;

    if (event.type === EVENT_TYPES.FUNDING_REQUEST_ACCEPTED) {
      logger.info('Funding request was approved. Crunching some numbers');

      await fundProposal(event.objectId);

      // Everything went fine so it is event time
      await createEvent({
        userId: event.userId,
        objectId: event.objectId,
        type: EVENT_TYPES.FUNDING_REQUEST_EXECUTED
      });
    }

    // @refactor
    if (event.type === EVENT_TYPES.REQUEST_TO_JOIN_ACCEPTED) {
      logger.info('Join request was approved. Starting to process payment');

      const proposal = await proposalDb.getJoinRequest(event.objectId);

      // If the proposal is monthly create subscription. Otherwise charge
      if (proposal.join.fundingType === 'monthly') {
        await createSubscription(proposal);
      } else {
        if (proposal.join.funding > 0) {
          const payment = await chargeBuyerTokenOneTime(proposal.id);

          await proposalDb.update({
            ...proposal,
            paymentState: payment.status,
            join: {
              ...proposal.join,
              payments: [
                ...(proposal.join.payments || []),
                payment.id
              ]
            }
          });

          await createEvent({
            type: payment.status === PAYMENT_STATUSES.CONFIRMED
              ? EVENT_TYPES.PAYMENT_CONFIRMED
              : EVENT_TYPES.PAYMENT_FAILED,
            objectId: payment.id,
            userId: payment.userId
          });

          if (payment.status === PAYMENT_STATUSES.FAILED)
            throw new CommonError('payment failed', {
              payment
            })


          // Add the user as member of the common
          await addCommonMemberByProposalId(proposal.id);

          // Update common balance info
          await updateCommonBalance(proposal.commonId, proposal.join.funding);


        } else {
          // Add the user as member
          await addCommonMemberByProposalId(proposal.id);
        }
      }
    }
  });
