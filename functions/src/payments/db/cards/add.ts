import { Timestamp } from 'firebase-admin/firestore';
import { BaseEntity } from '../../../shared/interfaces';
import { SharedOmit } from '../../../shared/types/SharedOmit';

import { ICard } from '../../../shared/interfaces/payments/cards/ICard';
import { CardCollection } from './CardCollection';
import { TransactionManager } from '../../../util/dbutils/TransactionManager';

/**
 * Prepares the passed card for saving and saves it. Please note that
 * there is *no* validation being done here. *Do not use directly!*
 *
 * @param card - the card to be saved
 */
export const addCard = async (card: SharedOmit<ICard, keyof BaseEntity>, cardId: string, manager?: TransactionManager): Promise<ICard> => {
  const cardDoc: ICard = {
    id: cardId,

    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),

    ...card,
  };

  if (manager) {
    manager.set(CardCollection
      .doc(cardId), cardDoc);
  } else {
    await CardCollection
      .doc(cardId)
      .set(cardDoc);
  } 

  return cardDoc;
};
