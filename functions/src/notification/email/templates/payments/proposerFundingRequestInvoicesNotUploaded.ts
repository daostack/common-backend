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

export const proposerFundingRequestInvoicesNotUploaded = {
  subject: `${testFlag()}Invoices haven't uploaded`,
  emailStubs,
  template
};
