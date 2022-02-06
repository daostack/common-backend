import { IProposal } from '../../../../../shared/interfaces/IProposal';

jest.mock('../../../../../proposals/database/updateProposal', () => ({
  updateProposal: jest.fn()
    .mockImplementation((payment: IProposal): Promise<IProposal> => Promise.resolve(payment))
}));