import { EVENT_TYPES } from '../../../../../shared/enums/EVENT_TYPES';
import { proposalDb } from '../../../../../proposals/database';
import { createEvent } from '../../../../../util/db/eventDbService';
import { CommonError } from '../../../../../util/errors';
import { isFailed } from '../../../helpers';
import { IJoinRequestProposal } from '../../../../../shared/interfaces/IJoinRequestProposal';
import { IPayment } from '../../../../../shared/interfaces/IPayment';

export const handleUnsuccessfulJoinPayment = async (proposal: IJoinRequestProposal, payment: IPayment): Promise<void> => {
  if (!isFailed(payment)) {
    throw new CommonError('Cannot handle unsuccessful payment if it is not failed', {
      payment
    });
  }

  // Create the event
  await createEvent({
    type: EVENT_TYPES.PAYMENT_FAILED,
    objectId: payment.id,
    userId: payment.userId
  });

  // Update the status of the proposal
  await proposalDb.update({
    id: proposal.id,
    paymentState: 'failed'
  });
};