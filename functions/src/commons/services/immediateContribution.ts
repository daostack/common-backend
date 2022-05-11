import { v4 } from 'uuid';

import { CardCollection } from '../../payments/db/cards';
import { chargeBuyerTokenImmediateContribution } from '../../payments/business/payme/payIn/chargeBuyerTokenImmediateContribution';
import { createPaymentPage } from '../../payments/business/payme/payIn/createPaymentPage';
import { isCommonMember, updateCommonBalance } from '../business';
import { createSubscriptionImmediateContribution } from '../../subscriptions/business/createImmediateContribution';
import { CONTRIBUTION } from '../../shared/enums/CONTRIBUTION';
import { ImmediateContributionPayload } from '../../shared/types/ImmediateContributionPayload';
import { IPayment } from '../../shared/interfaces/payments/IPayment';
import {
    ArgumentError,
    CommonError,
} from '../../util/errors';
import { commonsDb } from '../db';

export const immediateContribution = async (payload: ImmediateContributionPayload) => {

    const common = await commonsDb.get(payload.commonId);

    isCommonMember(common, payload.userId, true)

    const {
        amount,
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
                amount,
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
        payment = await createSubscriptionImmediateContribution({
            commonId,
            userId,
            amount,
            cardId: card.data().id,
            paymentId: v4(),
        });
        // common is updated in the create subscription function
    }

    if (contributionType === CONTRIBUTION.ONE_TIME) {
        payment = await chargeBuyerTokenImmediateContribution({
            commonId,
            amount,
            userId,
        });

        await updateCommonBalance(commonId, Number(payment.amount.amount));
    }

    if (payment?.error?.code)
        throw new CommonError('Could not finalize payment.', { payment });

    return payment;
};
