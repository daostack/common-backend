import { TransactionManager } from '../../../util/dbutils/TransactionManager';
import { CardCollection } from './CardCollection';

/**
 * Handles deleting a card
 * @param  id - the id of the card to be deleted
 * @return boolean true if success
 */
export const deleteCard = async (id: string, manager: TransactionManager): Promise<boolean> => {

  if (manager) {
    manager.delete(CardCollection.doc(id));
  } else {
    await CardCollection
    .doc(id)
    .delete();

  }

  return true;
};
