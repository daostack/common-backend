//TODO

import { testFlag } from '../../helpers';

const template = `
commonOwnerFundingRequestAcceptedUnknown moked-up email body
`;

const emailStubs = {
//   commonOwnerName: {
//     required: true
//   },
//   proposal: {
//     required: true
//   },
//   fundingAmount: {
//     required: true
//   },
//   commonName: {
//     required: true
//   },
//   supportChatLink: {
//     required: true
//   },
//   fromEmail: {
//     required: true
//   },
};

export const commonOwnerFundingRequestAcceptedUnknown = {
  subject: `${testFlag()}Related proposal approved - Missing information`,
  emailStubs,
  template
};
