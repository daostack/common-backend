import { IPayment } from '../../../../../shared/interfaces/IPayment';

jest.mock('../../../../../circlepay/payments/database/updatePayment', () => ({
  updatePaymentInDatabase: jest.fn()
    .mockImplementation((payment: IPayment): Promise<IPayment> => Promise.resolve(payment))
}));
