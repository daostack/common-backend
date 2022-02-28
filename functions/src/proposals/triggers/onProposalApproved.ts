import * as functions from 'firebase-functions';

import { updateCommonBalance } from '../../common/business/updateCommonBalance';
import { addCommonMemberByProposalId } from '../../common/business/addCommonMember';

import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { IEvent } from '../../shared/interfaces/IEvent';
import { createSubscription } from '../../subscriptions/business';
import { createEvent } from '../../util/db/eventDbService';
import { beginProposalFunding } from '../business/beginProposalFunding';
import { proposalDb } from '../database';

import { chargeBuyerToken } from '../../payments/business/payme/payIn/chargeBuyerToken';
import { PAYMENT_STATUSES } from '../../shared/enums/PAYMENT_STATUSES';
import { CONTRIBUTIONS } from '../../shared/enums/CONTRIBUTIONS';
import { SUBSCRIPTION_BASE } from '../../shared/enums/SUBSCRIPTION_BASE';
import { PaymentError } from '../../util/errors';
import { firestore } from 'firebase-admin';

export const onProposalApproved = functions.firestore
  .document(`/${COLLECTIONS.Events}/{id}`)
  .onCreate(async (eventSnap, _context) => {
    const event = eventSnap.data() as IEvent;

    if (event.type === EVENT_TYPES.FUNDING_REQUEST_ACCEPTED) {
      logger.info('Funding request was approved. Initilized funding process');

      await proposalDb.update({
        id: event.objectId,
        approvalDate: firestore.Timestamp.now(),
        invoicesNotUploadedNotificationsCounter: 0,
      })

      await beginProposalFunding(event.objectId);
    }

    if (event.type === EVENT_TYPES.REQUEST_TO_JOIN_ACCEPTED) {
      logger.info('Join request was approved. Starting to process payment');

      await proposalDb.update({
        id: event.objectId,
        approvalDate: firestore.Timestamp.now()
      })

      const proposal = await proposalDb.getJoinRequest(event.objectId);

      if (proposal.join.fundingType === CONTRIBUTIONS.MONTHLY) {
        await createSubscription(
          SUBSCRIPTION_BASE.PROPOSAL,
          {
            proposal,
            fundingAmount: proposal.join.funding,
            userId: proposal.proposerId,
            cardId: proposal.join.cardId,
          }
        );
      } else {
        if (proposal.join.funding > 0) {
          const payment = await chargeBuyerToken(
            SUBSCRIPTION_BASE.PROPOSAL,
            CONTRIBUTIONS.ONE_TIME,
            {
              proposal,
            }
          );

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

          if (payment.status === PAYMENT_STATUSES.FAILED) // need to expend error handling
            throw new PaymentError('payment failed', {
              ...payment.error,
              proposalId: proposal.id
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
