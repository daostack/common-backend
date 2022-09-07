import { v4 } from 'uuid';

import { CardCollection } from '../../payments/db/cards';
import { chargeBuyerTokenImmediateContribution } from '../../payments/business/payme/payIn/chargeBuyerTokenImmediateContribution';
import { createPaymentPage } from '../../payments/business/payme/payIn/createPaymentPage';
import { isCommonMember } from '../business';
import { addBalance } from '../business/balance/addBalance';
import { createSubscription } from '../../subscriptions/business/createSubscription';
import { CONTRIBUTION } from '../../shared/enums/CONTRIBUTION';
import { ImmediateContributionPayload } from '../../shared/schemas/immediateContribution';
import { IPayment } from '../../shared/interfaces/payments/IPayment';
import {
    ArgumentError,
    CommonError,
} from '../../util/errors';

export const immediateContribution = async (payload: ImmediateContributionPayload) => {

    await isCommonMember(payload.commonId, payload.userId, true)

    const {
        price,
        commonId,
        saveCard = false,
        userId,
        contributionType,
    } = payload;

    const [card] = (await CardCollection.where('ownerId', '==', payload.userId).get()).docs;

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
            }
        );
    }

    let payment: IPayment;

    if (contributionType === CONTRIBUTION.MONTHLY) {
        payment = await createSubscription({
            commonId,
            userId,
            price,
            cardId: card.data().id,
            paymentId: v4(),
        });
        // common is updated in the create subscription function
    } else if (contributionType === CONTRIBUTION.ONE_TIME) {
        payment = await chargeBuyerTokenImmediateContribution({
            commonId,
            price,
            userId,
        }, undefined);

        await addBalance({ commonId, amount: Number(payment.price.amount) });
    } else {
        throw new CommonError(`immediateContribution - contributionType not specified`, { contributionType, userId, commonId })
    }

    if (payment?.error?.code)
        throw new CommonError('Could not finalize payment.', { payment });

    return payment;
};
