import { CardCollection } from './CardCollection';

/**
 * Handles deleting a card
 * @param  id - the id of the card to be deleted
 * @return boolean true if success
 */
export const deleteCard = async (id: string): Promise<boolean> => {

  await CardCollection
    .doc(id)
    .delete();

  return true;
};
