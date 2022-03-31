import { IPaymeCallbackUpdate } from "../../../../shared/interfaces/payments/payme/IPaymeCallbackUpdate";
import { cardDb } from "../../../db/cards";
import { CommonError } from "../../../../util/errors";
import { subscriptionDb } from "src/subscriptions/db";
import { ICard } from "src/shared/interfaces/payments/cards/ICard";
import { ISubscription } from "src/shared/interfaces";

export const updateBuyerTokenStatus = async (data: IPaymeCallbackUpdate, { userId, cardId }) => {

    const {
        buyer_card_mask,
        buyer_name,
        payme_transaction_card_brand,
        buyer_key,
    } = data;

    let newCard : ICard

    try {
        newCard = await cardDb.add({
            token: buyer_key,
            provider: "PAYME",
            ownerId: userId,
            fullName: buyer_name,
            metadata: {
                network: payme_transaction_card_brand.toUpperCase(),
                digits: buyer_card_mask.substring(12)
            }
        }, cardId);
    } catch (e) {
        throw new CommonError('could not save card!', { userId, cardId, ...data },)
    }

    // connect all existing subs to the new card
    try {
        let userSubs : ISubscription[] = await subscriptionDb.getMany( { userId } )
        for ( let sub of userSubs ) {
          sub.cardId = newCard.id
          await subscriptionDb.update( sub )
        }
    } catch (e) {
        throw new CommonError('could not attach new card to existing subscriptions!', { userId, cardId, ...data },)
    }

    // delete all other existing user cards, since we can only have one card per user
    try {

        let userCards : ICard[] = await cardDb.getMany( { ownerId: userId } )
        for ( let card of userCards ) {
          if ( card.id != newCard.id ) {
              await cardDb.delete( card.id )
          }
        }

    } catch (e) {
        throw new CommonError('could not delete old user cards!', { userId, cardId, ...data },)
    }

    // also check all occurences of cardDb.add in the code

}
