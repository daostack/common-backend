import { ICommon } from '../../../../../shared/interfaces/ICommon';

jest.mock('../../../../../common/database/updateCommon', () => ({
  updateCommon: jest.fn()
    .mockImplementation((payment: ICommon): Promise<ICommon> => Promise.resolve(payment))
}));

jest.mock('../../../../../common/business/updateCommonBalance', () => ({
  updateCommonBalance: jest.fn()
}));