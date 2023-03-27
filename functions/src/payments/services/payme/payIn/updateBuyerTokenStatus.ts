import { cardDb } from "../../../db/cards";
import { CommonError } from "../../../../util/errors";
import { throneCard } from "./throneCard";
import { GetBuyerTokenReponse } from "../../../providers/payme/payIn/getBuyerToken";
import { TransactionManager } from "../../../../util/dbutils/TransactionManager";

interface UpdateBuyerTokenStatus {
    userId: string
    cardId: string
}

export const updateBuyerTokenStatus = async (buyer_name: string, buyerToken: GetBuyerTokenReponse, { userId, cardId }: UpdateBuyerTokenStatus, manager: TransactionManager) => {

    const {
        buyer_key,
        buyer_card_mask,
        buyer_card_expiry,
        buyer_card_brand,
    } = buyerToken

    try {
        const card = await cardDb.add({
            token: buyer_key,
            provider: "PAYME",
            ownerId: userId,
            fullName: buyer_name as string,
            metadata: {
                network: buyer_card_brand.toUpperCase(),
                digits: buyer_card_mask.substring(12),
                expiration: buyer_card_expiry
            }
        }, cardId, manager);

        await throneCard(card, manager)

    } catch (e) {
        throw new CommonError('could not save card!', { userId, cardId, buyerToken },)
    }

}
