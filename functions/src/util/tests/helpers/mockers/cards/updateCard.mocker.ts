import { ICard } from '../../../../../shared/interfaces/ICard';

jest.mock('../../../../../circlepay/cards/database/updateCard', () => ({
  updateCardInDatabase: jest.fn()
    .mockImplementation((card: ICard): Promise<ICard> => Promise.resolve(card))
}));
