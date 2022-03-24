import { IPaymeCallbackUpdate } from "../../../../shared/interfaces/payments/payme/IPaymeCallbackUpdate";
import { cardDb } from "../../../db/cards";
import { createEvent } from "../../../../util/db/eventDbService";
import { EVENT_TYPES } from "../../../../shared/enums/EVENT_TYPES";
import { CommonError } from "../../../../util/errors";

export const updateBuyerTokenStatus = async (
    data: IPaymeCallbackUpdate,
    {
        userId,
        cardId,
        isCardUpdating,
    }
) => {
    const {
        buyer_card_mask,
        buyer_name,
        payme_transaction_card_brand,
        buyer_key,
    } = data;

    try {
        await cardDb.add({
            token: buyer_key,
            provider: "PAYME",
            ownerId: userId,
            fullName: buyer_name,
            metadata: {
                network: payme_transaction_card_brand.toUpperCase(),
                digits: buyer_card_mask.substring(12)
            }
        }, cardId);

        if (isCardUpdating)
            await createEvent({
                userId,
                objectId: cardId,
                type: EVENT_TYPES.CARD_UPDATED,
            });
    } catch (e) {
        throw new CommonError('could not save card!', { userId, cardId, ...data },)
    }
}
