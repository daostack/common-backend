import { ArgumentError, CommonError, UnauthorizedError } from '../../util/errors';
import { hasPermission } from '../../users/business';
import { CONTRIBUTION } from '../../shared/enums/CONTRIBUTION';
import { validate } from '../../util/validate';
import { immediateContributionValidationSchema } from '../../shared/schemas/immediateContributionValidationSchema';
import { CardCollection } from '../../payments/db/cards';
import { createSubscriptionImmediateContribution } from '../../subscriptions/business/createSubscriptionImmediateContribution';
import { chargeBuyerTokenImmediateContribution } from '../../payments/business/payme/payIn/chargeBuyerTokenImmediateContribution';
import { IPayment } from '../../shared/interfaces/payments/IPayment';
import { createPaymentPage } from '../../payments/business/payme/payIn/createPaymentPage';
import { v4 } from 'uuid';
import { updateCommonBalance } from '../../common/business/updateCommonBalance';


interface ImmediateContributionPayload {
    amount: number
    commonId: string
    saveCard?: boolean
    userId: string
    contributionType: CONTRIBUTION
    paymentId?: string
}


export const immediateContribution = async (payload: ImmediateContributionPayload): Promise<IPayment | { link: string, paymentId: string }> => {

    await validate<ImmediateContributionPayload>(payload, immediateContributionValidationSchema);

    if (! await hasPermission(payload.userId, payload.commonId)) {
        throw new UnauthorizedError();
    }

    const {
        amount,
        commonId,
        saveCard = false,
        userId,
        contributionType
    } = payload;

    const paymentId = v4();

    const [card] = (await CardCollection.where('userId', '==', payload.userId).get()).docs;

    let payment: IPayment;

    if (card.exists) {
        if (contributionType === CONTRIBUTION.MONTHLY) {
            payment = await createSubscriptionImmediateContribution({
                commonId,
                userId,
                amount,
                cardId: card.data().id,
                paymentId
            })

            // common is updated in the create subscription function
        }

        if (contributionType === CONTRIBUTION.ONE_TIME) {
            payment = await chargeBuyerTokenImmediateContribution({
                commonId,
                amount,
                userId
            })

            await updateCommonBalance(commonId, Number(payment.amount));
        }
    }


    if (!card.exists) {
        if (!saveCard && contributionType === CONTRIBUTION.MONTHLY) throw new ArgumentError("cant create a subscription without saving card details");

        return await createPaymentPage({ amount, paymentId, saveCard, contributionType, commonId, userId });
    }

    if (payment.error.code) {
        throw new CommonError('could not finalize payment.', { payment });
    }

    return payment;
};
