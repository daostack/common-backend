import { Query } from 'firebase-admin/firestore';
import { ICard } from '../../../shared/interfaces/payments/cards/ICard';
import { CardCollection } from './CardCollection';
import { IGetCardsOptions } from '../../../shared/interfaces/payments/cards/IGetCardsOptions';
import { TransactionManager } from '../../../util/dbutils/TransactionManager';

/**
 * Returns all cards matching the chosen options
 *
 * @param options - The options for filtering the cards
 */
export const getCards = async (options: IGetCardsOptions, manager?: TransactionManager): Promise<ICard[]> => {
  let cardsQuery: Query<ICard> = CardCollection;

  if (options.ownerId) {
    cardsQuery = cardsQuery.where('ownerId', '==', options.ownerId);
  }

  if (options.cardId) {
    cardsQuery = cardsQuery.where('cardId', '==', options.cardId);
  }

  if (options.provider) {
    cardsQuery = cardsQuery.where('provider', '==', options.provider);
  }

  if (options.sort) {
    const { sort } = options;

    if (sort.orderByAsc) {
      cardsQuery = cardsQuery.orderBy(sort.orderByAsc);
    } else if (sort.orderByDesc) {
      cardsQuery = cardsQuery.orderBy(sort.orderByDesc, 'desc');
    }

    if (sort.limit) {
      cardsQuery = cardsQuery.limit(sort.limit);
    }
  }

  return manager ? 
    (await manager.query(cardsQuery)).docs.map(card => card.data()) : 
    (await cardsQuery.get()).docs.map(card => card.data());
};