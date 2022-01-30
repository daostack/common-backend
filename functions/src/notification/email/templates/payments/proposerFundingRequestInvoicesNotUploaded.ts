//TODO

import { testFlag } from '../../../helpers';

const template = `
{{log}} moked-up email body
`;

const emailStubs = {
  proposerName: {
    required: true
  },
  proposerEmail: {
    required: true
  },
  proposerId: {
    required: true
  },
};

export const proposerFundingRequestInvoicesNotUploaded = {
  subject: `${testFlag()}Invoices haven't uploaded`,
  emailStubs,
  template
};
