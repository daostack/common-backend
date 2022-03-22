import * as functions from 'firebase-functions';
import { firestore } from 'firebase-admin';

import {
  updateCommonBalance,
  addCommonMemberByProposalId,
} from '../../commons/business';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { CONTRIBUTION } from '../../shared/enums/CONTRIBUTION';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { PAYMENT_STATUSES } from '../../shared/enums/PAYMENT_STATUSES';
import { IEvent } from '../../shared/interfaces/events/IEvent';
import { createSubscriptionJoinProposal } from '../../subscriptions/business';
import { createEvent } from '../../util/db/eventDbService';
import { beginProposalFunding } from '../business';
import { proposalsDb } from '../db';
import { chargeBuyerTokenJoinProposal } from '../../payments/business/payme/payIn/chargeBuyerTokenJoinProposal';
import { PaymentError } from '../../util/errors';

export const onProposalApproved = functions.firestore
  .document(`/${COLLECTIONS.Events}/{id}`)
  .onCreate(async (eventSnap, _context) => {
    const event = eventSnap.data() as IEvent;

    if (event.type === EVENT_TYPES.FUNDING_REQUEST_ACCEPTED) {
      logger.info('Funding request was approved. Initilized funding process');

      await proposalsDb.update({
        id: event.objectId,
        approvalDate: firestore.Timestamp.now(),
        invoicesNotUploadedNotificationsCounter: 0,
      });

      await beginProposalFunding(event.objectId);
    }

    if (event.type === EVENT_TYPES.REQUEST_TO_JOIN_ACCEPTED) {
      logger.info('Join request was approved. Starting to process payment');

      await proposalsDb.update({
        id: event.objectId,
        approvalDate: firestore.Timestamp.now()
      });

      const proposal = await proposalsDb.getJoin(event.objectId);

      if (proposal.join.fundingType === CONTRIBUTION.MONTHLY) {
        await createSubscriptionJoinProposal(proposal);
      } else {
        if (proposal.join.funding > 0) {
          const payment = await chargeBuyerTokenJoinProposal(
            {
              proposalId: proposal.id,
              amount: proposal.join.funding,
            }
          );

          await proposalsDb.update({
            ...proposal,
            paymentState: payment.status,
            join: {
              ...proposal.join,
              payments: [
                ...(proposal.join.payments || []),
                payment.id,
              ],
            },
          });

          await createEvent({
            type: payment.status === PAYMENT_STATUSES.CONFIRMED
              ? EVENT_TYPES.PAYMENT_CONFIRMED
              : EVENT_TYPES.PAYMENT_FAILED,
            objectId: payment.id,
            userId: payment.userId,
          });

          if (payment.status === PAYMENT_STATUSES.FAILED)
            throw new PaymentError(
              'payment failed',
              {
                ...payment.error,
                proposalId: proposal.id,
              }
            );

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
