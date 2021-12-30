
import { commonRouter } from '../../../util';
import { createBuyerTokenPage } from '../../controllers/payme/payIn/createBuyerTokenPage';
import { updateBuyerTokenStatus } from '../../controllers/payme/payIn/updateBuyerTokenStatus';

export const payInRouter = commonRouter();

payInRouter.post('/update-buyer-token-status', updateBuyerTokenStatus);

payInRouter.post('/create-buyer-token-page', createBuyerTokenPage);
