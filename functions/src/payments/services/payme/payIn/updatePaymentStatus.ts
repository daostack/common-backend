import { v4 } from "uuid";
import { CONTRIBUTION } from "../../../../shared/enums/CONTRIBUTION";
import { CONTRIBUTION_SOURCE_TYPE } from "../../../../shared/enums/CONTRIBUTION_SOURCE_TYPE";
import { ArgumentError, CommonError } from '../../../../util/errors';
import { cardDb } from "../../../db/cards";
import { paymentDb } from "../../../db/payments";
import { determinePaymentStatus } from "../../../utils";
import { ICard } from "../../../../shared/interfaces/payments/cards/ICard";
import { createSubscription } from "../../../../subscriptions/business/createSubscription";
import { throneCard } from "./throneCard";
import { addBalance } from "../../../../commons/business/balance/addBalance";
import { PaymePayment } from "../../../providers/payme/payIn/getPayment";
import { paymePayInProvider } from "../../../providers/payme/payIn";
import { getClientKey } from "../../../providers/payme/utils";
import { TransactionManager } from "../../../../util/dbutils/TransactionManager";

interface UpdatePaymentStatus {
    payment: PaymePayment,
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
export const updatePaymentStatus = async (payload: UpdatePaymentStatus, manager: TransactionManager) => {

    const { payment: {
        sale_status,
        sale_payme_id,
        sale_buyer_details: {
            buyer_card_brand,
            buyer_card_mask,
            buyer_card_expiry,
            buyer_name
        },
        sale_fees,
        sale_currency
    }, identifiers: { commonId, paymentId, userId, amount }, query } = payload;

    const { saveCard = '0', contributionType, contributionSourceType } = query;

    if (!Number(saveCard) && contributionType === CONTRIBUTION.MONTHLY) throw new ArgumentError("cant create a subscription without saving card details");


    if (contributionType === CONTRIBUTION.ONE_TIME) {

        let card: ICard | null = null;

        if (Number(saveCard)) {
            try {
                const buyerToken = await paymePayInProvider.getBuyerToken({
                    payme_client_key: await getClientKey(),
                    payme_sale_id: sale_payme_id
                })

                card = await cardDb.add({
                    token: buyerToken.buyer_key,
                    provider: "PAYME",
                    ownerId: userId,
                    fullName: buyer_name,
                    metadata: {
                        network: buyer_card_brand.toUpperCase(),
                        digits: buyer_card_mask.substring(12),
                        expiration: buyer_card_expiry
                    }
                }, v4(), manager);

                await throneCard(card, manager)

            } catch (e) {
                throw new CommonError('could not save card!', { payload })
            }
        }

        const { sale_processing_fee } = sale_fees;

        const payment = await paymentDb.add({
            type: 'one-time',
            status: determinePaymentStatus({ providerPaymentStatus: sale_status, details: { payload } }),
            price: {
                amount,
                currency: sale_currency
            },
            fees: {
                amount: Number(sale_processing_fee),
                currency: sale_currency,
            },
            source: {
                id: card?.id ?? 'unsaved',
                saleId: sale_payme_id,
                provider: 'PAYME'
            },
            commonId,
            userId,
            paymentMethod: 'card',
            contributionSourceType
        }, paymentId, manager);

        await addBalance({ commonId, amount: payment.price }, manager);

        return payment;
    }

    if (contributionType === CONTRIBUTION.MONTHLY) {
        let card: ICard;

        const buyerToken = await paymePayInProvider.getBuyerToken({
            payme_client_key: await getClientKey(),
            payme_sale_id: sale_payme_id
        })

        try {
            card = await cardDb.add({
                token: buyerToken.buyer_key,
                provider: "PAYME",
                ownerId: userId,
                fullName: buyer_name,
                metadata: {
                    network: buyer_card_brand.toUpperCase(),
                    digits: buyer_card_mask.substring(12),
                    expiration: buyer_card_expiry
                }
            }, v4(), manager);

            await throneCard(card, manager)

        } catch (e) {
            throw new CommonError('could not save card!', { payload })
        }

        await createSubscription({
            commonId,
            userId,
            price: {
                amount,
                currency: sale_currency
            },
            cardId: card.id,
            paymentId,
            contributionSourceType
        }, manager)
    }
}
