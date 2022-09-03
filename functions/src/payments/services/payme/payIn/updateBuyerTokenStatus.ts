import { IPaymeCallbackUpdate } from "../../../../shared/interfaces/payments/payme/IPaymeCallbackUpdate";
import { cardDb } from "../../../db/cards";
import { CommonError } from "../../../../util/errors";
import { throneCard } from "./throneCard";

interface UpdateBuyerTokenStatus {
    userId: string
    cardId: string
}

export const updateBuyerTokenStatus = async (data: IPaymeCallbackUpdate, { userId, cardId }: UpdateBuyerTokenStatus) => {

    const {
        buyer_card_mask,
        buyer_name,
        payme_transaction_card_brand,
        buyer_key,
        buyer_card_exp
    } = data;

    try {
        let card = await cardDb.add({
            token: buyer_key,
            provider: "PAYME",
            ownerId: userId,
            fullName: buyer_name,
            metadata: {
                network: payme_transaction_card_brand.toUpperCase(),
                digits: buyer_card_mask.substring(12),
                expiration: buyer_card_exp
            }
        }, cardId);

        await throneCard(card)

    } catch (e) {
        throw new CommonError('could not save card!', { userId, cardId, ...data },)
    }

}
