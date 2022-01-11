//TODO

import { testFlag } from '../../../helpers';

const template = `
{{log}} moked-up email body
`;

const emailStubs = {
  sellerId: {
    required: true
  },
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

export const commonOwnerPayMeSellerValidationApproved = {
  subject: `${testFlag()}Trustee approved your funding request!`,
  emailStubs,
  template
};
