import { commonRouter } from '../../util';
import { addPayoutDocs } from '../controllers/payOutDocs/addPayoutDocs';
import { deletePayoutDocs } from '../controllers/payOutDocs/deletePayoutDocs';

export const payOutDocsRouter = commonRouter();

payOutDocsRouter.post('/add', addPayoutDocs);

payOutDocsRouter.delete('/delete', deletePayoutDocs);
