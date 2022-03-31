
import { cardDb } from "../../../db/cards";
import { CommonError } from "../../../../util/errors";
import { subscriptionDb } from "../../../../subscriptions/db";
import { ICard } from "../../../../shared/interfaces/payments/cards/ICard";
import { ISubscription } from "../../../../shared/interfaces";

// since we only support one card per user:
// after the user creates a new card, connect all his subscriptions to the new card,
// and delete all his old cards.

export const throneCard = async ( newCard : ICard ) : Promise<boolean> => {

    // connect all existing subs to the new card
    try {
        let userSubs : ISubscription[] = await subscriptionDb.getMany( { userId: newCard.ownerId } )
        for ( let sub of userSubs ) {
          sub.cardId = newCard.id
          await subscriptionDb.update( sub )
        }
    } catch (e) {
        throw new CommonError('could not attach new card to existing subscriptions!', { userId: newCard.ownerId, cardId: newCard.id, ...newCard },)
    }

    // delete all other existing user cards, since we can only have one card per user
    try {

        let userCards : ICard[] = await cardDb.getMany( { ownerId: newCard.ownerId } )
        for ( let card of userCards ) {
          if ( card.id != newCard.id ) {
              await cardDb.delete( card.id )
          }
        }

    } catch (e) {
        throw new CommonError('could not delete old user cards!', { userId: newCard.ownerId, cardId: newCard.id, ...newCard },)
    }

    return true
}
