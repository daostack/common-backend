import { db } from '../../../util';
import { COLLECTIONS } from '../../../shared/enums/COLLECTIONS';
import { ICard } from '../../../shared/interfaces/payments/cards/ICard';

import { addCard } from './add';
import { getCard } from './get';
import { getCards } from './getMany';
import { deleteCard } from './delete';
import { updateCardInDatabase } from './update';

export const CardCollection = db.collection(COLLECTIONS.Cards)
  .withConverter<ICard>({
    fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): ICard {
      return snapshot.data() as ICard;
    },
    toFirestore(object: ICard | Partial<ICard>): FirebaseFirestore.DocumentData {
      return object;
    }
  });

export const cardDb = {
  /**
   * Method, used for adding new cards in the firestore.
   * Requires nice and formatted documents as it does not do any
   * validation on them. It will return the created card with the
   * generated values for createdAt, updatedAt and the ID of the document
   */
  add: addCard,

  /**
   * Returns just one card by it's document ID. If no card is found NotFoundError
   * will be thrown
   */
  get: getCard,

  /**
   * Gets an array of card that match the provided options or if
   * no cards are found just an empty array
   */
  getMany: getCards,

  update: updateCardInDatabase,

  delete: deleteCard,

};