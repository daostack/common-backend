
import { addCard } from './add';
import { getCard } from './get';
import { getCards } from './getMany';
import { deleteCard } from './delete';
import { updateCardInDatabase } from './update';
import { getOfUser } from './getOfUser';


export const cardDb = {

  add: addCard,

  get: getCard,

  /**
   * Gets an array of card that match the provided options or if
   * no cards are found just an empty array
   */
  getMany: getCards,

  update: updateCardInDatabase,

  delete: deleteCard,

  getOfUser

};