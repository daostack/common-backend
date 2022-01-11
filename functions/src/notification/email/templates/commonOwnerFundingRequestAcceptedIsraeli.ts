//TODO

import { testFlag } from '../../helpers';

const template = `
commonOwnerFundingRequestAcceptedIsraeli moked-up email body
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
//   proposalId: {
//     required: true
//   },
//   fromEmail: {
//     required: true
//   },
};

export const commonOwnerFundingRequestAcceptedIsraeli = {
  subject: `${testFlag()}Related funding proposal was approved`,
  emailStubs,
  template
};
