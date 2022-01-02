import { commonRouter } from '../../../util';
import { saveLegalDocsInfo } from '../../controllers/payme/payOut/saveLegalDocsInfo';
import { unlinkLegalDocs } from '../../controllers/payme/payOut/unlinkLegalDocs';
import { paymeListener } from '../../controllers/payme/payOut/paymeListener';

export const payOutRouter = commonRouter();

payOutRouter.post('/save-legal-docs-info', saveLegalDocsInfo);
payOutRouter.delete('/unlink-legal-docs/:proposalID', unlinkLegalDocs);
payOutRouter.post('/payme-listener', paymeListener);

