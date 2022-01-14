//TODO

import { testFlag } from '../../../helpers';

const template = `
{{log}} moked-up email body
`;

const emailStubs = {
  proposalId: {
    required: true
  },
  proposerName: {
    required: true
  },
  proposerEmail: {
    required: true
  },
  proposerId: {
    required: true
  },
  log: {
    require: true
  }
};

export const proposerFundingRequestTrusteeRejected = {
  subject: `${testFlag()}Trustee rejected the invoices`,
  emailStubs,
  template
};
