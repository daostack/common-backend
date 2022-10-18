import { v4 } from "uuid";
import { CONTRIBUTION } from "../../../../shared/enums/CONTRIBUTION";
import { CONTRIBUTION_SOURCE_TYPE } from "../../../../shared/enums/CONTRIBUTION_SOURCE_TYPE";
import { IPaymeCallbackUpdate } from "../../../../shared/interfaces/payments/payme/IPaymeCallbackUpdate";
import { ArgumentError, CommonError } from '../../../../util/errors';
import { cardDb } from "../../../db/cards";
import { paymentDb } from "../../../db/payments";
import { determinePaymentStatus } from "../../../utils";
import { getPaymentFee } from "../../../business/payme/payIn/getPaymentFee";
import { ICard } from "../../../../shared/interfaces/payments/cards/ICard";
import { createSubscription } from "../../../../subscriptions/business/createSubscription";
import { throneCard } from "./throneCard";
import { addBalance } from "../../../../commons/business/balance/addBalance";

interface UpdatePaymentStatus {
    body: IPaymeCallbackUpdate,
    identifiers: {
        commonId: string,
        paymentId: string
        userId: string,
        amount: number
    },
    query: {
        saveCard: string,
        contributionType: CONTRIBUTION,
        contributionSourceType: CONTRIBUTION_SOURCE_TYPE
    }
}
export const updatePaymentStatus = async (payload: UpdatePaymentStatus) => {

    const { body: {
        status_error_code,
        payme_sale_status,
        payme_sale_id,
        status_error_details,
        buyer_key,
        payme_transaction_card_brand,
        buyer_card_mask,
        buyer_card_exp,
        currency
    }, identifiers: { commonId, paymentId, userId, amount }, query } = payload;

    const { saveCard = '0', contributionType, contributionSourceType } = query;

    if (!Number(saveCard) && contributionType === CONTRIBUTION.MONTHLY) throw new ArgumentError("cant create a subscription without saving card details");


    if (contributionType === CONTRIBUTION.ONE_TIME) {

        let card: ICard | null = null;

        if (Number(saveCard)) {
            try {
                card = await cardDb.add({
                    token: buyer_key,
                    provider: "PAYME",
                    ownerId: userId,
                    fullName: payload.body.buyer_name,
                    metadata: {
                        network: payme_transaction_card_brand.toUpperCase(),
                        digits: buyer_card_mask.substring(12),
                        expiration: buyer_card_exp
                    }
                }, v4());

                await throneCard(card)

            } catch (e) {
                throw new CommonError('could not save card!', { payload })
            }
        }

        const { fee, error: feeError } = await getPaymentFee(payme_sale_id);

        const payment = await paymentDb.add({
            type: 'one-time',
            status: determinePaymentStatus({ providerPaymentStatus: payme_sale_status, details: { payload } }),
            price: {
                amount,
                currency
            },
            fees: {
                amount: fee,
                currency,
                ...(feeError && { error: feeError })
            },
            source: {
                id: card?.id ?? 'unsaved',
                saleId: payme_sale_id,
                provider: 'PAYME'
            },
            commonId,
            userId,
            paymentMethod: 'card',
            ...(
                Number(status_error_code) && {
                    error: {
                        code: Number(status_error_code),
                        details: status_error_details || 'No details'
                    }
                }
            ),
            contributionSourceType
        }, paymentId);

        await addBalance({ commonId, amount: Number(payment.price.amount) });

        return payment;
    }

    if (contributionType === CONTRIBUTION.MONTHLY) {
        let card: ICard;

        try {
            card = await cardDb.add({
                token: buyer_key,
                provider: "PAYME",
                ownerId: userId,
                fullName: payload.body.buyer_name,
                metadata: {
                    network: payme_transaction_card_brand.toUpperCase(),
                    digits: buyer_card_mask.substring(12),
                    expiration: buyer_card_exp
                }
            }, v4());

            await throneCard(card)

        } catch (e) {
            throw new CommonError('could not save card!', { payload })
        }

        await createSubscription({
            commonId,
            userId,
            price: {
                amount,
                currency
            },
            cardId: card.id,
            paymentId,
            contributionSourceType
        })
    }
}
