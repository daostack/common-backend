import moment from 'moment';
import { v4 } from 'uuid';
import { createSubscriptionPayment } from '../handlers/createSubscriptionPayment';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { createEvent } from '../../util/db/eventDbService';
import { ISubscription } from '../../shared/interfaces/ISubscription';
import { SUBSCRIPTION_BASE } from '../../shared/enums/SUBSCRIPTION_BASE';

/**
 * Charges one subscription (only if the due date is
 * today or in the past) by the subscription entity
 *
 * @param subscription - the subscription entity
 */
export const chargeSubscription = async (subscription: ISubscription): Promise<void> => {
  // Check if the due date is in the past (only the date and not the time)
  if (!moment(subscription.dueDate.toDate()).isSameOrBefore(new Date(), 'day')) {
    logger.error(`Trying to charge subscription ${subscription.id}, but the due date is in the future!`, { subscription });

    return;
  }

  try {
    await createSubscriptionPayment(
      (
        subscription.proposalId
          ? SUBSCRIPTION_BASE.PROPOSAL
          : SUBSCRIPTION_BASE.COMMON
      ),
      {
        subscriptionId: subscription.id,
        sessionId: v4(),
      }
    );
  } catch (e) {
    logger.error('Payment for subscription has failed!', {
      subscriptionId: subscription.id
    });

    await createEvent({
      userId: subscription.userId,
      objectId: subscription.id,
      type: EVENT_TYPES.SUBSCRIPTION_PAYMENT_FAILED,
    });
  }
};
