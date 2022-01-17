//TODO

import { testFlag } from '../../../helpers';

const template = `
{{log}} moked-up email body
`;

const emailStubs = {
  userName: {
    required: true
  },
  userEmail: {
    required: true
  },
  userId: {
    required: true
  },
  log: {
    required: true
  },
};

export const commonOwnerFundingRequestTransferCompleted = {
  subject: `${testFlag()}Trustee approved your funding request!`,
  emailStubs,
  template
};
