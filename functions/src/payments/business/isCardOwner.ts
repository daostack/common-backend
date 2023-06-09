import { cardDb } from "../db/cards";

export const isCardOwner = async (
  userId: string,
  cardId: string
): Promise<boolean> => {
  const { ownerId } = await cardDb.get(cardId);

  return userId === ownerId;
};
