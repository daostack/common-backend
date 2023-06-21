import { QueryDocumentSnapshot } from "firebase-admin/firestore";
import {
  Common,
  Discussion,
  DiscussionMessage,
  Payment,
  Proposal,
  Subscription,
  IEventData,
  MemberAdmittance,
  FundsAllocation,
  User,
  AssignCircle,
  RemoveCircle,
  CreateCircle,
  Survey,
  DeleteCommon,
  DiscussionMessageOwnerType,
} from "../shared/interfaces";
import { proposalsDb } from "../proposals/db/proposals";
import { commonsDb } from "../commons/db/common";
import { subscriptionDb } from "../subscriptions/db";
import { paymentDb } from "../payments/db/payments";
import { discussionDb, discussionMessageDb } from "../discussion/db";
import { NOTIFICATIONS_CONFIG } from "../shared/configs";
import { getCommonNotificationModerators } from "../commons/business";
import { EVENT_TYPES, ACTIONS } from "../shared/enums";
import { CommonMembersSubcollection } from "../commons/db/commonMembers/CommonMembersSubcollection";
import { userDb } from "../users/db";

/**
 * [handleUserFilter      - handles adding users to the userFilter of the notification]
 * @param userIDs         - IDs of the owners of the last X messages
 * @param userFilter      - the array of userId of the users that need to recieve the notification
 * @return                - true: the loop got to break; in this scenario we want to stop the loop in 'limitRecipients' as well
 *                          false: when we didn't hit 'break' and we need 'limitRecipients' to keep running
 */
const handleUserFilter = (userIDs: string[], userFilter: string[]): boolean => {
  const discussionMessageOwner = userIDs[0];
  for (
    let i = 1, limitCounter = userFilter.length;
    i < userIDs.length &&
    limitCounter <= NOTIFICATIONS_CONFIG.MAX_NOTIFICATIONS_COUNT;
    i++
  ) {
    if (discussionMessageOwner === userIDs[1] && limitCounter === 0) {
      // don't notify any users, this is a consecutive comment of the same user
      return true;
    }
    if (
      !userFilter.includes(userIDs[i]) &&
      userIDs[i] !== discussionMessageOwner
    ) {
      userFilter.push(userIDs[i]);
    }
    // increment counter for each messageOwner in users, including duplicates, but excluding consecutive duplicates
    if (userIDs[i] !== userIDs[i - 1]) {
      limitCounter++;
    }
  }
  return false;
};

// excluding event owner (message creator, etc) from userFilter so she wouldn't get notified
const excludeOwner = (membersId: string[], ownerId: string): string[] =>
  membersId.filter((memberId) => memberId !== ownerId);

/**
 *
 * [Notification limiting; users would stop
 * receiving comment notifications after 5 notifications were already sent
 * when the user comments, the counter is 'reset' and starting counting 5 notifications again
 *
 * @param  discussionOwner        - owner of the discussion/proposal
 * @param  discussionId           - id of the discussion/proposal
 * @return userFilter             - array of users that should be notified about this comment
 */
const limitRecipients = async (
  discussionOwner: string,
  discussionId: string,
  discussionMessageOwner?: string
) => {
  let users = [],
    lastDoc = null,
    didBreak = false;
  const userFilter: string[] = [];

  do {
    const messages: QueryDocumentSnapshot<DiscussionMessage>[] =
      await discussionMessageDb.getDiscussionMessagsSnapshot(
        discussionId,
        NOTIFICATIONS_CONFIG.MESSAGES_LIMIT,
        lastDoc
      );

    // the last doc from which to start counting the next batch of messages
    lastDoc = messages[messages.length - 1];

    users = messages.flatMap((message) => {
      const data = message.data() as DiscussionMessage;
      if (data.ownerType === DiscussionMessageOwnerType.System) return [];
      return [data.ownerId];
    });

    // when this is the first comment, users will be empty, discussionOwner should get this notification, if we get here after a few baches, it's fine
    messages.length < NOTIFICATIONS_CONFIG.MESSAGES_LIMIT &&
      users.push(discussionOwner);

    didBreak = handleUserFilter(users, userFilter);
  } while (
    userFilter.length <= NOTIFICATIONS_CONFIG.MAX_NOTIFICATIONS_COUNT &&
    users.length >= NOTIFICATIONS_CONFIG.MESSAGES_LIMIT &&
    !didBreak
  );

  if (!discussionMessageOwner) {
    return userFilter;
  }

  return excludeOwner(userFilter, discussionMessageOwner);
};

export const eventData: Partial<Record<EVENT_TYPES, IEventData>> = {
  [EVENT_TYPES.COMMON_CREATED]: {
    eventObject: async (commonId: string) =>
      await commonsDb.get(commonId, true),

    notifyUserFilter: (common: Common) => {
      return [common.founderId];
    },
  },
  [EVENT_TYPES.COMMON_CREATION_FAILED]: {
    eventObject: async (commonId: string) =>
      await commonsDb.get(commonId, true),

    notifyUserFilter: (common: Common) => {
      return [common.founderId];
    },
  },
  [EVENT_TYPES.FUNDING_REQUEST_CREATED]: {
    eventObject: async (proposalId: string) =>
      await proposalsDb.get(proposalId, true),

    notifyUserFilter: async (proposal: FundsAllocation) => {
      const common = await commonsDb.get(proposal.data.args.commonId, true);
      const userFilter = (
        await CommonMembersSubcollection(common.id).get()
      ).docs.map((member) => member.id);
      return excludeOwner(userFilter, proposal.data.args.proposerId);
    },
  },
  [EVENT_TYPES.REQUEST_TO_JOIN_CREATED]: {
    eventObject: async (proposalId: string) =>
      await proposalsDb.get(proposalId, true),

    notifyUserFilter: async (proposal: MemberAdmittance) => {
      const common = await commonsDb.get(proposal.data.args.commonId, true);
      return [
        //proposal.proposerId,
        common.founderId,
      ];
    },
  },
  [EVENT_TYPES.MESSAGE_CREATED]: {
    eventObject: async (discussionMessageId: string) =>
      await discussionMessageDb.getDiscussionMessage(discussionMessageId, true),

    notifyUserFilter: async (discussionMessage: DiscussionMessage) => {
      // message can be attached to a discussion or to a proposal (in proposal chat)
      const discussionId = discussionMessage.discussionId;
      const discussion = await discussionDb.getDiscussion(discussionId, true);

      const discussionOwner = discussion?.ownerId;
      return await limitRecipients(
        discussionOwner,
        discussionId,
        discussionMessage.ownerType === DiscussionMessageOwnerType.User
          ? discussionMessage.ownerId
          : undefined
      );
    },
  },
  [EVENT_TYPES.DISCUSSION_CREATED]: {
    eventObject: async (discussionId: string) =>
      await discussionDb.getDiscussion(discussionId, true),

    notifyUserFilter: async (discussion: Discussion) => {
      const common = await commonsDb.get(discussion.commonId, true);
      const members = (
        await CommonMembersSubcollection(common.id).get()
      ).docs.map((member) => member.data().userId);
      return excludeOwner(members, discussion.ownerId);
    },
  },
  [EVENT_TYPES.COMMON_WHITELISTED]: {
    eventObject: async (commonId: string) =>
      await commonsDb.get(commonId, true),

    notifyUserFilter: async (common: Common) => {
      const allUsers = await userDb.getMany({});
      const usersId = allUsers.map((user: User) => user.uid);
      return excludeOwner(usersId, common.founderId);
    },
  },
  [EVENT_TYPES.FUNDING_REQUEST_ACCEPTED]: {
    eventObject: async (proposalId: string) =>
      await proposalsDb.get(proposalId, true),

    notifyUserFilter: async (proposal: FundsAllocation) => {
      return [proposal.data.args.proposerId];
    },
  },
  [EVENT_TYPES.FUNDING_REQUEST_ACCEPTED_INSUFFICIENT_FUNDS]: {
    eventObject: async (proposalId: string) =>
      await proposalsDb.get(proposalId, true),

    notifyUserFilter: async (proposal: FundsAllocation) => {
      return [proposal.data.args.proposerId];
    },
  },
  [EVENT_TYPES.FUNDING_REQUEST_REJECTED]: {
    eventObject: async (proposalId: string) =>
      await proposalsDb.get(proposalId, true),

    notifyUserFilter: async (proposal: FundsAllocation) => {
      return [proposal.data.args.proposerId];
    },
  },
  [EVENT_TYPES.REQUEST_TO_JOIN_REJECTED]: {
    eventObject: async (proposalId: string) =>
      await proposalsDb.get(proposalId, true),

    notifyUserFilter: async (proposal: MemberAdmittance) => {
      return [proposal.data.args.proposerId];
    },
  },
  [EVENT_TYPES.PAYMENT_CONFIRMED]: {
    eventObject: async (paymentId: string) =>
      await paymentDb.get(paymentId, true),

    notifyUserFilter: async (payingUserId: string) => {
      return [payingUserId];
    },
  },
  [EVENT_TYPES.SUBSCRIPTION_CANCELED_BY_PAYMENT_FAILURE]: {
    eventObject: async (subscriptionId: string) =>
      await subscriptionDb.get(subscriptionId, true),

    notifyUserFilter: async (subscription: Subscription) => {
      return [subscription.userId];
    },
  },
  [EVENT_TYPES.SUBSCRIPTION_PAYMENT_CONFIRMED]: {
    eventObject: async (paymentId: string) =>
      await paymentDb.get(paymentId, true),

    notifyUserFilter: async (payment: Payment) => {
      return [payment.userId];
    },
  },
  [EVENT_TYPES.SUBSCRIPTION_CANCELED_BY_USER]: {
    eventObject: async (subscriptionId: string) =>
      await subscriptionDb.get(subscriptionId, true),

    notifyUserFilter: async (subscription: Subscription) => {
      return [subscription.userId];
    },
  },
  [EVENT_TYPES.REQUEST_TO_JOIN_COMPLETED]: {
    eventObject: async (proposalId: string) =>
      await proposalsDb.get(proposalId, true),

    notifyUserFilter: async (proposal: MemberAdmittance) => {
      return [proposal.data.args.proposerId];
    },
  },
  [EVENT_TYPES.COMMON_MEMBER_ADDED]: {
    eventObject: async (proposalId: string) =>
      await proposalsDb.get(proposalId, true),
    notifyUserFilter: async (proposal: MemberAdmittance) => {
      return [proposal.data.args.proposerId];
    },
  },
  [EVENT_TYPES.DISCUSSION_MESSAGE_REPORTED]: {
    eventObject: async (discussionMessageId: string) =>
      await discussionMessageDb.getDiscussionMessage(discussionMessageId, true),

    notifyUserFilter: async (discussionMessage: DiscussionMessage) => {
      return await getCommonNotificationModerators(
        discussionMessage.commonId,
        ACTIONS.RECEIVE_REPORT_MESSAGE_NOTIFICATION
      );
    },
  },
  [EVENT_TYPES.PROPOSAL_REPORTED]: {
    eventObject: async (proposalId: string) =>
      await proposalsDb.get(proposalId, true),

    notifyUserFilter: async (proposal: Proposal) => {
      return await getCommonNotificationModerators(
        proposal.data.args.commonId,
        ACTIONS.RECEIVE_REPORT_PROPOSAL_NOTIFICATION
      );
    },
  },
  [EVENT_TYPES.DISCUSSION_REPORTED]: {
    eventObject: async (discussionId: string) =>
      await discussionDb.getDiscussion(discussionId, true),

    notifyUserFilter: async (discussion: Discussion) => {
      return await getCommonNotificationModerators(
        discussion.commonId,
        ACTIONS.RECEIVE_REPORT_DISCUSSION_NOTIFICATION
      );
    },
  },
  [EVENT_TYPES.FUNDING_REQUEST_INVOICES_NOT_UPLOADED]: {
    eventObject: async (proposalId: string) =>
      (await proposalsDb.get(proposalId, true)) as FundsAllocation,

    notifyUserFilter: async (proposal: FundsAllocation) =>
      proposal.data.tracker.invoicesNotUploadedNotificationsCounter <
      NOTIFICATIONS_CONFIG.MAX_INVOICES_NOT_UPLOADED_NOTIFICATIONS_COUNT
        ? [proposal.data.args.proposerId]
        : [],
  },
  [EVENT_TYPES.FUNDING_REQUEST_TRANSFER_COMPLETED]: {
    eventObject: async (proposalId: string) =>
      (await proposalsDb.get(proposalId, true)) as FundsAllocation,

    notifyUserFilter: async (proposal: FundsAllocation) => [
      proposal.data.args.proposerId,
    ],
  },
  [EVENT_TYPES.FUNDING_REQUEST_TRUSTEE_REJECTED]: {
    eventObject: async (proposalId: string) =>
      (await proposalsDb.get(proposalId, true)) as FundsAllocation,

    notifyUserFilter: async (proposal: FundsAllocation) => [
      proposal.data.args.proposerId,
    ],
  },
  [EVENT_TYPES.ASSIGN_CIRCLE_PROPOSAL_ACCEPTED]: {
    eventObject: async (proposalId: string) =>
      (await proposalsDb.get(proposalId, true)) as AssignCircle,

    notifyUserFilter: async (proposal: AssignCircle) => [
      proposal.data.args.proposerId,
    ],
  },
  [EVENT_TYPES.REMOVE_CIRCLE_PROPOSAL_ACCEPTED]: {
    eventObject: async (proposalId: string) =>
      (await proposalsDb.get(proposalId, true)) as RemoveCircle,

    notifyUserFilter: async (proposal: RemoveCircle) => [
      proposal.data.args.proposerId,
    ],
  },
  [EVENT_TYPES.CREATE_CIRCLE_PROPOSAL_ACCEPTED]: {
    eventObject: async (proposalId: string) =>
      (await proposalsDb.get(proposalId, true)) as CreateCircle,

    notifyUserFilter: async (proposal: CreateCircle) => [
      proposal.data.args.proposerId,
    ],
  },
  [EVENT_TYPES.SURVEY_ACCEPTED]: {
    eventObject: async (proposalId: string) =>
      (await proposalsDb.get(proposalId, true)) as Survey,

    notifyUserFilter: async (proposal: Survey) => [
      proposal.data.args.proposerId,
    ],
  },
  [EVENT_TYPES.DELETE_COMMON_PROPOSAL_ACCEPTED]: {
    eventObject: async (proposalId: string) =>
      (await proposalsDb.get(proposalId, true)) as DeleteCommon,

    notifyUserFilter: async (proposal: DeleteCommon) => [
      proposal.data.args.proposerId,
    ],
  },
  [EVENT_TYPES.DISCUSSION_DELETED]: {
    eventObject: async (discussionId: string) =>
      (await discussionDb.unsafe_getDiscussion(
        discussionId,
        true
      )) as Discussion,

    notifyUserFilter: async (discussion: Discussion) => [discussion.ownerId],
  },
};
