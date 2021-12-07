import { ISubscription } from '../../../../../shared/interfaces/ISubscription';

jest.mock('../../../../../subscriptions/database/updateSubscription', () => ({
  updateSubscription: jest.fn()
    .mockImplementation((subscription: ISubscription): Promise<ISubscription> => Promise.resolve(subscription))
}));