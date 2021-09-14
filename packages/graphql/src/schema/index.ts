import path from 'path';
import { makeSchema, queryComplexityPlugin, fieldAuthorizePlugin } from 'nexus';

import { UserTypes } from './Types/Users';
import { WireTypes } from './Types/Wires';
import { CardTypes } from './Types/Cards';
import { VoteTypes } from './Types/Votes';
import { RoleTypes } from './Types/Roles';
import { EventTypes } from './Types/Events';
import { CommonTypes } from './Types/Common';
import { ReportTypes } from './Types/Reports';
import { PayoutTypes } from './Types/Payouts';
import { PaymentTypes } from './Types/Payments';
import { SettingsTypes } from './Types/Settings';
import { ProposalTypes } from './Types/Proposals';
import { StatisticTypes } from './Types/Statistics';
import { DiscussionTypes } from './Types/Discussion';
import { CommonMemberTypes } from './Types/CommonMember';
import { NotificationTypes } from './Types/Notifications';
import { CommonSubscriptionTypes } from './Types/CommonSubscriptions';

import { UrlScalar } from './Shared/Scalars/Url.scalar';
import { VoidScalar } from './Shared/Scalars/Void.scalar';
import { DateScalar } from './Shared/Scalars/Date.scalar';
import { JsonScalar } from './Shared/Scalars/Json.scalar';
import { UuidScalar } from './Shared/Scalars/Uuid.scalar';

import { LinkType, LinkInputType } from './Shared/Types/Link.type';

import { AddressInterface } from './Shared/Interfaces/Address.interface';
import { BaseEntityInterface } from './Shared/Interfaces/BaseEntity.interface';

import { PaginateInput } from './Shared/Inputs/Paginate.input';
import { StringFilterInput } from './Shared/Inputs/StringFilter.input';
import { BillingDetailsInput } from './Shared/Inputs/BillingDetails.input';
import { EntitiesIdsInput } from './Shared/Inputs/EntitiesIds.input';

import { SortOrder } from './Shared/Enums/SortBy.enum';
import { CountryEnum } from './Shared/Enums/Country.enum';

const types = [
  UserTypes,
  WireTypes,
  RoleTypes,
  CardTypes,
  VoteTypes,
  EventTypes,
  CommonTypes,
  ReportTypes,
  PayoutTypes,
  PaymentTypes,
  ProposalTypes,
  SettingsTypes,
  StatisticTypes,
  DiscussionTypes,
  CommonMemberTypes,
  NotificationTypes,
  CommonSubscriptionTypes,

  // Scalars
  UrlScalar,
  DateScalar,
  JsonScalar,
  UuidScalar,
  VoidScalar,

  // Shared Enums
  SortOrder,
  CountryEnum,

  // Shared Types
  LinkType,

  // Shared Interfaces
  BaseEntityInterface,
  AddressInterface,

  // Shared Input Types
  PaginateInput,
  LinkInputType,
  StringFilterInput,
  BillingDetailsInput,
  EntitiesIdsInput
];

export const schema = makeSchema({
  types,
  outputs: {
    typegen: path.join(__dirname, '../generated/', 'nexus-typegen.ts'),
    schema: path.join(__dirname, '../generated/', 'schema.graphql')
  },
  contextType: {
    module: path.join(__dirname, '../context'),
    export: 'IRequestContext'
  },
  plugins: [
    queryComplexityPlugin(),
    fieldAuthorizePlugin()
  ]
});
