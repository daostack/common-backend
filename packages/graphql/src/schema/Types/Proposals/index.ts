import { ProposalType } from './Types/Proposal.type';
import { JoinProposalType } from './Types/JoinProposal.type';
import { FundingProposalType } from './Types/FundingProposal.type';

import { CreateJoinProposalInput, CreateJoinProposalMutation } from './Mutations/CreateJoinProposal.mutation';
import { CreateFundingProposalInput, CreateFundingProposalMutation } from './Mutations/CreateFundingProposal.mutation';

import { ProposalLinkInput } from './Inputs/ProposalLink.input';
import { ProposalFileInput } from './Inputs/ProposalFile.input';
import { ProposalImageInput } from './Inputs/ProposalImage.input';
import { ProposalWhereInput } from './Inputs/ProposalWhere.input';
import { ProposalWhereUniqueInput } from './Inputs/ProposalWhereUnique.input';

import { FinalizeProposalMutation } from './Mutations/FinalizeProposalMutation';

import { ProposalStateEnum } from './Enums/ProposalState.enum';
import { ProposalTypeEnum } from './Enums/ProposalType.enum';
import { FundingStateEnum } from './Enums/FundingState.enum';
import { PaymentStateEnum } from './Enums/PaymentState.enum';

import { GetProposalQuery } from './Queries/GetProposal.query';

import { ProposalDiscussionsExtension } from './Extensions/ProposalDiscussions.extension';
import { ProposalDiscussionMessages } from './Extensions/ProposalDiscussionMessages.extension';
import { ProposalFundingExtension } from './Extensions/ProposalFunding.extension';
import { ProposalCommonExtension } from './Extensions/ProposalCommon.extension';
import { ProposalJoinExtension } from './Extensions/ProposalJoin.extension';
import { ProposalReportExtension } from './Extensions/ProposalReports.extension';

import { ProposalChangeSubscription } from './Subscriptions/ProposalChange.subscription';
import { GetProposalsQuery } from './Queries/GetProposals.query';
import { ProposalProposerExtension } from './Enums/ProposalProposer.extension';
import { ProposalVotesExtension } from './Enums/ProposalVotes.extension';
import { FundingProposalWhereInput } from './Inputs/FundingProposalWhere.input';

import { ChangeProposalVisibilityMutation } from './Mutations/ChangeProposalVisibility.mutation';

export const ProposalTypes = [
  ProposalType,

  JoinProposalType,
  FundingProposalType,

  ProposalWhereInput,
  FundingProposalWhereInput,
  CreateJoinProposalInput,

  CreateFundingProposalInput,
  FinalizeProposalMutation,
  CreateJoinProposalMutation,

  ChangeProposalVisibilityMutation,

  CreateFundingProposalMutation,
  ProposalLinkInput,
  ProposalFileInput,

  ProposalImageInput,
  ProposalTypeEnum,
  ProposalStateEnum,
  FundingStateEnum,
  PaymentStateEnum,

  GetProposalQuery,
  GetProposalsQuery,

  ProposalWhereUniqueInput,

  ProposalDiscussionsExtension,
  ProposalDiscussionMessages,
  ProposalProposerExtension,
  ProposalFundingExtension,
  ProposalCommonExtension,
  ProposalVotesExtension,
  ProposalReportExtension,
  ProposalJoinExtension,
  ProposalReportExtension,

  ProposalChangeSubscription
];
