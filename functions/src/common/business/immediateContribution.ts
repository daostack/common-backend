import { CommonError, UnauthorizedError } from '../../util/errors';
import { hasPermission } from '../../users/business';
import { CONTRIBUTION } from '../../shared/enums/CONTRIBUTION';
import { validate } from '../../util/validate';
import { immediateContributionValidationSchema } from '../../shared/schemas/immediateContributionValidationSchema';
import { CardCollection } from '../../payments/db/cards';
import { createSubscriptionImmediateContribution } from '../../subscriptions/business/createSubscriptionImmediateContribution';
import { chargeBuyerTokenImmediateContribution } from '../../payments/business/payme/payIn/chargeBuyerTokenImmediateContribution'
import { IPayment } from '../../shared/interfaces/payments/IPayment';
// import { createPaymentPage } from '../../payments/business/payme/payIn/createPaymentPage'

interface ImmediateContributionPayload {
    amount: number
    commonId: string
    saveCard?: boolean
    userId: string
    contributionType: CONTRIBUTION
}


export const immediateContribution = async (payload: ImmediateContributionPayload): Promise<IPayment> => {

    await validate<ImmediateContributionPayload>(payload, immediateContributionValidationSchema);

    if (! await hasPermission(payload.userId, payload.commonId)) {
        throw new UnauthorizedError();
    }

    const {
        amount,
        commonId,
        // saveCard = false,
        userId,
        contributionType
    } = payload;

    // check if card exists, if it does charge it and update balance

    const [card] = (await CardCollection.where('userId', '==', payload.userId).get()).docs;

    let payment: IPayment;

    if (card.exists) {
        if (contributionType === CONTRIBUTION.MONTHLY) {
            payment = await createSubscriptionImmediateContribution({
                commonId,
                userId,
                amount,
                cardId: card.data().id
            })
        }

        if (contributionType === CONTRIBUTION.ONE_TIME) {
            payment = await chargeBuyerTokenImmediateContribution({
                commonId,
                amount,
                userId
            })
        }
    }

    if (!card.exists) {
        // check if saving is needed

        // generate payment page with saving or without

        // return the link with payment id

        // in redis check for type of update if it's a that payment update the status

        // save or don't save the card
    }

    if (payment.error.code) {
        throw new CommonError('could not finalize payment.', { payment });
    }

    return payment;
};
