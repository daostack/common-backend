import { commonRouter } from '../../../util';
import { saveLegalDocsInfo } from '../../controllers/payme/payOut/saveLegalDocsInfo';
import { unlinkLegalDocs } from '../../controllers/payme/payOut/unlinkLegalDocs';
import { hasLegalDocs } from '../../controllers/payme/payOut/hasLegalDocs';

export const payOutRouter = commonRouter();

payOutRouter.post('/save-legal-docs-info', saveLegalDocsInfo);
payOutRouter.delete('/unlink-legal-docs/:proposalID', unlinkLegalDocs);
payOutRouter.get('/has-legal-docs/:proposalID', hasLegalDocs);
