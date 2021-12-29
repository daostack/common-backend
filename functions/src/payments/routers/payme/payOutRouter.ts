import { commonRouter } from '../../../util';
import { saveLegalDocsInfo } from '../../controllers/payme/payOut/saveLegalDocsInfo';
import { unlinkLegalDocs } from '../../controllers/payme/payOut/unlinkLegalDocs';

export const payOutRouter = commonRouter();

payOutRouter.post('/save-legal-docs-info', saveLegalDocsInfo);
payOutRouter.delete('/unlink-legal-docs/:proposalID', unlinkLegalDocs);
