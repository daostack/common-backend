import { commonRouter } from '../../../util';
import { savePayoutLegalDocsInfo } from '../../controllers/payme/payOut/savePayoutLegalDocsInfo';
import { unlinkLegalDocs } from '../../controllers/payme/payOut/unlinkLegalDocs';
import { isProposalHasLegalDocs } from '../../controllers/payme/payOut/isProposalHasLegalDocs';
import { saveUserLegalDocsInfo } from '../../controllers/payme/payOut/saveUserLegalDocsInfo';

export const payOutRouter = commonRouter();

payOutRouter.post('/save-payout-legals-info', savePayoutLegalDocsInfo);
payOutRouter.post('/save-user-legals-info', saveUserLegalDocsInfo);

payOutRouter.get('/unlink-legal-docs/:proposalID', unlinkLegalDocs);
payOutRouter.get('/has-legal-docs/:proposalID', isProposalHasLegalDocs);
