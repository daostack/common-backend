//TODO

import { testFlag } from '../../helpers';

const template = `
commonOwnerFundingRequestAcceptedForeign moked-up email body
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
//     require: true
//   },
};

export const commonOwnerFundingRequestAcceptedForeign = {
  subject: `${testFlag()}Related funding proposal was approved`,
  emailStubs,
  template
};
