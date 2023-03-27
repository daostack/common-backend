import { v4 } from 'uuid';

import { cardDb } from '../../payments/db/cards';
import { createPayment } from '../../payments/business/createPayment';
import { createPaymentPage } from '../../payments/business/payme/payIn/createPaymentPage';
import { isCommonMember } from '../business';
import { addBalance } from '../business/balance/addBalance';
import { createSubscription } from '../../subscriptions/business/createSubscription';
import { CONTRIBUTION } from '../../shared/enums/CONTRIBUTION';
import { ImmediateContributionPayload } from '../../shared/schemas/immediateContribution';
import { Payment } from '../../shared/interfaces/payments/Payment';
import {
    ArgumentError,
    CommonError,
} from '../../util/errors';
import { CONTRIBUTION_SOURCE_TYPE } from '../../shared/enums/CONTRIBUTION_SOURCE_TYPE';
import { TransactionManager } from '../../util/dbutils/TransactionManager';

export const immediateContribution = async (payload: ImmediateContributionPayload, manager: TransactionManager) => {

    await isCommonMember(payload.commonId, payload.userId, true, manager)

    const {
        price,
        commonId,
        saveCard = false,
        userId,
        contributionType,
    } = payload;

    const [card] = await cardDb.getMany({ ownerId: payload.userId }, manager)

    if (!card) {
        if (
            !saveCard
            && (contributionType === CONTRIBUTION.MONTHLY)
        ) throw new ArgumentError('Cannot create a subscription without saving card details');

        return await createPaymentPage(
            {
                price,
                paymentId: v4(),
                saveCard,
                contributionType,
                commonId,
                userId,
                contributionSourceType: CONTRIBUTION_SOURCE_TYPE.COMMON_IMMEDIATE
            },
            manager
        );
    }

    let payment: Payment;

    if (contributionType === CONTRIBUTION.MONTHLY) {
        payment = await createSubscription({
            commonId,
            userId,
            price,
            cardId: card.id,
            paymentId: v4(),
            contributionSourceType: CONTRIBUTION_SOURCE_TYPE.COMMON_IMMEDIATE
        }, manager) as Payment;

        // common is updated in the create subscription function
    } else if (contributionType === CONTRIBUTION.ONE_TIME) {
        payment = await createPayment({
            commonId,
            price,
            userId,
            contributionSourceType: CONTRIBUTION_SOURCE_TYPE.COMMON_IMMEDIATE
        }, manager);

        await addBalance({ commonId, amount: payment.price }, manager);
    } else {
        throw new CommonError(`immediateContribution - contributionType not specified`, { contributionType, userId, commonId })
    }

    if (payment?.error?.code)
        throw new CommonError('Could not finalize payment.', { payment });

    return payment;
};
