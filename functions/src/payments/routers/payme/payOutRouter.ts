import { commonRouter } from '../../../util';
import { paymeListener } from '../../controllers/payme/payOut/paymeListener';

export const paymePayOutRouter = commonRouter();

paymePayOutRouter.post('/payme-listener', paymeListener);

