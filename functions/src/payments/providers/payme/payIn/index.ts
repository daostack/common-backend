
import { commonRouter } from '../../../../util';
import { createPaymentPage } from './createPaymentPage';
import { updatePaymentStatus } from './updatePaymentStatus';

export const payInRouter = commonRouter();

payInRouter.post('/update-payment-status', updatePaymentStatus);
  
/**
 * example: payme/payin/create-payment-page?sale_price=12000&product_name=ice&capture_buyer=0
 */
payInRouter.get('/create-payment-page', createPaymentPage);