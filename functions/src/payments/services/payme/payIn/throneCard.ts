
import { cardDb } from "../../../db/cards";
import { CommonError } from "../../../../util/errors";
import { subscriptionDb } from "../../../../subscriptions/db";
import { ICard } from "../../../../shared/interfaces/payments/cards/ICard";
import { TransactionManager } from "../../../../util/dbutils/TransactionManager";

// since we only support one card per user:
// after the user creates a new card, connect all his subscriptions to the new card,
// and delete all his old cards.

export const throneCard = async (newCard: ICard, manager: TransactionManager): Promise<boolean> => {

    // connect all existing subs to the new card
    try {
        const userSubs = await subscriptionDb.getMany({ userId: newCard.ownerId }, manager)
        for (const sub of userSubs) {
            sub.cardId = newCard.id
            await subscriptionDb.update(sub, undefined,  manager)
        }
    } catch (e) {
        throw new CommonError('could not attach new card to existing subscriptions!', { userId: newCard.ownerId, cardId: newCard.id, ...newCard },)
    }

    // delete all other existing user cards, since we can only have one card per user
    try {

        const userCards = await cardDb.getMany({ ownerId: newCard.ownerId }, manager)
        for (const card of userCards) {
            if (card.id != newCard.id) {
                await cardDb.delete(card.id, manager)
            }
        }

    } catch (e) {
        throw new CommonError('could not delete old user cards!', { userId: newCard.ownerId, cardId: newCard.id, ...newCard },)
    }

    return true
}
