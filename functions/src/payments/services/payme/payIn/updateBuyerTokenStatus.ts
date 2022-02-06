import { IUpdateBuyerTokenStatus } from "../../../../shared/interfaces/payments/payme/IUpdateBuyerTokenStatus";
import { cardDb } from "../../../db/cards";
import { CommonError } from "../../../../util/errors";

export const updateBuyerTokenStatus = async (data: IUpdateBuyerTokenStatus, { userId, cardId }) => {

    const {
        buyer_card_mask,
        payme_transaction_card_brand,
        buyer_key,
    } = data;

    try {
        await cardDb.add({
            token: buyer_key,
            provider: "PAYME",
            ownerId: userId,
            metadata: {
                network: payme_transaction_card_brand.toUpperCase(),
                digits: buyer_card_mask.substr(12)
            }
        }, cardId);
    } catch (e) {
        throw new CommonError('could not save card!', { userId, cardId, ...data },)
    }
}