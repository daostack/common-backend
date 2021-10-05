import { DiscussionType } from './Types/Discussion.type';
import { DiscussionMessageType } from './Types/DiscussionMessage.type';
import { DiscussionSubscriptionType } from './Types/DiscussionSubscription.type';

import { DiscussionTypeEnum } from './Enums/DiscussionType.enum';
import { DiscussionMessageTypeEnum } from './Enums/DiscussionMessageType.enum';
import { DiscussionSubscriptionTypeEnum } from './Enums/DiscussionSubscriptionType.enum';

import { GetDiscussionQuery } from './Queries/GetDiscussion.query';
import { GetDiscussionsQuery } from './Queries/GetDiscussions.query';
import { GetDiscussionMessageQuery } from './Queries/GetDiscussionMessage.query';

import { DiscussionMessagesOrderByInput } from './Inputs/DiscussionMessagesOrderBy.input';
import { DiscussionSubscriptionOrderByInput } from './Inputs/DiscussionSubscriptionOrderBy.input';
import { DiscussionWhereInput } from './Inputs/DiscussionWhere.input';

import { DiscussionMessagesExtension } from './Extensions/DiscussionMessages.extension';
import { DiscussionMessageReportsExtension } from './Extensions/DiscussionMessageReports.extension';
import { DiscussionSubscriptionDiscussionExtension } from './Extensions/DiscussionSubscriptionDiscussion.extension';
import { DiscussionOwnerExtension } from './Extensions/DiscussionOwner.extension';
import { DiscussionMessageOwnerExtension } from './Extensions/DiscussionMessagesOwner.extension';
import {DiscussionReportExtension} from './Extensions/DiscussionReports.extension';

import { DiscussionMessageCreatedSubscription } from './Subscriptions/DiscussionMessageCreated.subscription';

import { ChangeDiscussionSubscriptionTypeMutation } from './Mutations/ChangeDiscussionSubscriptionType.mutation';
import { ChangeDiscussionVisibilityMutation } from './Mutations/ChangeDiscussionVisibility.mutation';
import { CreateDiscussionInput, CreateDiscussionMutation } from './Mutations/CreateDiscussion.mutation';
import { ChangeDiscussionMessageVisibilityMutation } from './Mutations/ChangeDiscussionMessageVisibility.mutation';

import {
  CreateDiscussionMessageInput,
  CreateDiscussionMessageMutation
} from './Mutations/CreateDiscussionMessage.mutation';


export const DiscussionTypes = [
  DiscussionType,
  DiscussionMessageType,
  DiscussionSubscriptionType,

  DiscussionTypeEnum,
  DiscussionMessageTypeEnum,
  DiscussionSubscriptionTypeEnum,

  GetDiscussionQuery,
  GetDiscussionsQuery,
  GetDiscussionMessageQuery,

  DiscussionMessagesOrderByInput,
  DiscussionSubscriptionOrderByInput,
  DiscussionWhereInput,

  DiscussionMessagesExtension,
  DiscussionMessageReportsExtension,
  DiscussionSubscriptionDiscussionExtension,
  DiscussionOwnerExtension,
  DiscussionMessageOwnerExtension,
  DiscussionReportExtension,

  CreateDiscussionInput,
  CreateDiscussionMutation,

  CreateDiscussionMessageInput,
  CreateDiscussionMessageMutation,

  ChangeDiscussionSubscriptionTypeMutation,
  ChangeDiscussionVisibilityMutation,
  ChangeDiscussionMessageVisibilityMutation,

  DiscussionMessageCreatedSubscription
];