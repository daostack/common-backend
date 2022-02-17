import { ICommon } from "../shared/interfaces/ICommon";
import { IDiscussion } from "../shared/interfaces/IDiscussion";
import { IDiscussionMessage } from "../shared/interfaces/IDiscussionMessage";
import { getDiscussionMessageById } from "../util/db/discussionMessagesDb";
import { proposalDb } from "../proposals/database";
import { commonDb } from "../common/database";
import { getAllUsers } from "../util/db/userDbService";
import { subscriptionDb } from "../subscriptions/database";
import { paymentDb } from "../payments/db/payments";
import { discussionDb } from "../discussion/database";
import { discussionMessageDb } from "../discussionMessage/database";
import { NOTIFICATIONS_CONFIG } from "../shared/configs/NOTIFICATIONS_CONFIG";
import { IPayment } from "../shared/interfaces/payments/IPayment";
import { getCommonModerators } from "../common/business";
import { EVENT_TYPES } from "../shared/enums/EVENT_TYPES";
import { IProposal } from "../shared/interfaces/IProposal";
import { ISubscription } from "../shared/interfaces/ISubscription";
import { IEventData } from "../shared/interfaces/IEventData";
import { IFundingRequestProposal } from "../shared/interfaces";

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
 * @discuss - I don't think this is event related and I think this
 * should be moved to the notifications domain
 */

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
  discussionMessageOwner: string
): Promise<string[]> => {
  let users = [],
    lastDoc = null,
    didBreak = false;
  const userFilter = [];

  do {
    // eslint-disable-next-line no-await-in-loop
    const messages = await discussionMessageDb.getDiscussionMessagsSnapshot(
      discussionId,
      NOTIFICATIONS_CONFIG.MESSAGES_LIMIT,
      lastDoc
    );
    // the last doc from which to start counting the next batch of messages
    lastDoc = messages[messages.length - 1];
    users = messages.map(
      (message) => (message.data() as IDiscussionMessage).ownerId
    );
    // when this is the first comment, users will be empty, discussionOwner should get this notification, if we get here after a few baches, it's fine
    messages.length < NOTIFICATIONS_CONFIG.MESSAGES_LIMIT &&
      users.push(discussionOwner);
    didBreak = handleUserFilter(users, userFilter);
  } while (
    userFilter.length <= NOTIFICATIONS_CONFIG.MAX_NOTIFICATIONS_COUNT &&
    users.length >= NOTIFICATIONS_CONFIG.MESSAGES_LIMIT &&
    !didBreak
  );

  return excludeOwner(userFilter, discussionMessageOwner);
};

export const eventData: Record<string, IEventData> = {
  [EVENT_TYPES.COMMON_CREATED]: {
    eventObject: async (commonId: string): Promise<any> =>
      await commonDb.get(commonId),

    notifyUserFilter: (common: ICommon): string[] => {
      return [common.members[0].userId];
    },
  },
  [EVENT_TYPES.COMMON_CREATION_FAILED]: {
    eventObject: async (commonId: string): Promise<any> =>
      await commonDb.get(commonId),

    notifyUserFilter: (common: ICommon): string[] => {
      return [common.members[0].userId];
    },
  },
  [EVENT_TYPES.FUNDING_REQUEST_CREATED]: {
    eventObject: async (proposalId: string): Promise<any> =>
      await proposalDb.getProposal(proposalId),

    notifyUserFilter: async (proposal: IProposal): Promise<string[]> => {
      const proposalDao = await commonDb.get(proposal.commonId);
      const userFilter = proposalDao.members.map((member) => {
        return member.userId;
      });
      return excludeOwner(userFilter, proposal.proposerId);
    },
  },
  [EVENT_TYPES.REQUEST_TO_JOIN_CREATED]: {
    eventObject: async (proposalId: string): Promise<any> =>
      await proposalDb.getProposal(proposalId),

    notifyUserFilter: async (proposal: IProposal): Promise<string[]> => {
      const common = await commonDb.get(proposal.commonId);
      return [
        //proposal.proposerId,
        common.metadata.founderId,
      ];
    },
  },
  [EVENT_TYPES.MESSAGE_CREATED]: {
    eventObject: async (discussionMessageId: string): Promise<any> =>
      (await getDiscussionMessageById(discussionMessageId)).data(),

    notifyUserFilter: async (
      discussionMessage: IDiscussionMessage
    ): Promise<string[]> => {
      // message can be attached to a discussion or to a proposal (in proposal chat)
      const discussionId = discussionMessage.discussionId;
      const discussion =
        (await discussionDb.getDiscussion(discussionId, {
          throwOnFailure: false,
        })) || (await proposalDb.getProposal(discussionId));

      const discussionOwner = discussion.proposerId || discussion.ownerId;
      return await limitRecipients(
        discussionOwner,
        discussionId,
        discussionMessage.ownerId
      );
    },
  },
  [EVENT_TYPES.DISCUSSION_CREATED]: {
    eventObject: async (discussionId: string): Promise<any> =>
      await discussionDb.getDiscussion(discussionId),

    notifyUserFilter: async (discussion: IDiscussion): Promise<string[]> => {
      const common = await commonDb.get(discussion.commonId);
      const members = common.members.map((member) => member.userId);
      return excludeOwner(members, discussion.ownerId);
    },
  },
  [EVENT_TYPES.COMMON_WHITELISTED]: {
    eventObject: async (commonId: string): Promise<any> =>
      await commonDb.get(commonId),

    notifyUserFilter: async (common: ICommon): Promise<string[]> => {
      const allUsers = await getAllUsers();
      const usersId = allUsers.map((user) => user.uid);
      return excludeOwner(usersId, common.members[0].userId);
    },
  },
  [EVENT_TYPES.FUNDING_REQUEST_ACCEPTED]: {
    eventObject: async (proposalId: string): Promise<any> =>
      await proposalDb.getProposal(proposalId),

    notifyUserFilter: async (proposal: IProposal): Promise<string[]> => {
      return [proposal.proposerId];
    },
  },
  [EVENT_TYPES.FUNDING_REQUEST_ACCEPTED_INSUFFICIENT_FUNDS]: {
    eventObject: async (proposalId: string): Promise<any> =>
      await proposalDb.getProposal(proposalId),

    notifyUserFilter: async (proposal: IProposal): Promise<string[]> => {
      return [proposal.proposerId];
    },
  },
  [EVENT_TYPES.FUNDING_REQUEST_REJECTED]: {
    eventObject: async (proposalId: string): Promise<any> =>
      await proposalDb.getProposal(proposalId),

    notifyUserFilter: async (proposal: IProposal): Promise<string[]> => {
      return [proposal.proposerId];
    },
  },
  [EVENT_TYPES.REQUEST_TO_JOIN_REJECTED]: {
    eventObject: async (proposalId: string): Promise<any> =>
      await proposalDb.getProposal(proposalId),

    notifyUserFilter: async (proposal: IProposal): Promise<string[]> => {
      return [proposal.proposerId];
    },
  },
  [EVENT_TYPES.PAYMENT_FAILED]: {
    eventObject: async (proposalId: string): Promise<any> =>
      await proposalDb.getProposal(proposalId),

    notifyUserFilter: async (proposal: IProposal): Promise<string[]> => {
      return [proposal.proposerId];
    },
  },
  [EVENT_TYPES.SUBSCRIPTION_CANCELED_BY_PAYMENT_FAILURE]: {
    eventObject: async (subscriptionId: string): Promise<any> =>
      await subscriptionDb.get(subscriptionId),

    notifyUserFilter: async (
      subscription: ISubscription
    ): Promise<string[]> => {
      return [subscription.userId];
    },
  },
  [EVENT_TYPES.SUBSCRIPTION_PAYMENT_CONFIRMED]: {
    eventObject: async (paymentId: string): Promise<any> =>
      await paymentDb.get(paymentId),

    notifyUserFilter: async (payment: IPayment): Promise<string[]> => {
      return [payment.userId];
    },
  },
  [EVENT_TYPES.SUBSCRIPTION_CANCELED_BY_USER]: {
    eventObject: async (subscriptionId: string): Promise<any> =>
      await subscriptionDb.get(subscriptionId),

    notifyUserFilter: async (
      subscription: ISubscription
    ): Promise<string[]> => {
      return [subscription.userId];
    },
  },
  [EVENT_TYPES.REQUEST_TO_JOIN_EXECUTED]: {
    eventObject: async (proposalId: string): Promise<any> =>
      await proposalDb.getProposal(proposalId),

    notifyUserFilter: async (proposal: IProposal): Promise<string[]> => {
      return [proposal.proposerId];
    },
  },
  [EVENT_TYPES.COMMON_MEMBER_ADDED]: {
    eventObject: async (proposalId: string): Promise<any> =>
      await proposalDb.getProposal(proposalId),
    // eslint-disable-next-line @typescript-eslint/explicit-module-boundary-types
    notifyUserFilter: async (proposal: any): Promise<string[]> => {
      return [proposal.proposerId];
    },
  },
  [EVENT_TYPES.DISCUSSION_MESSAGE_REPORTED]: {
    eventObject: async (discussionMessageId: string): Promise<any> =>
      (await getDiscussionMessageById(discussionMessageId)).data(),

    notifyUserFilter: async (
      discussionMessage: IDiscussionMessage
    ): Promise<string[]> => {
      return await getCommonModerators(discussionMessage.commonId);
    },
  },
  [EVENT_TYPES.PROPOSAL_REPORTED]: {
    eventObject: async (proposalId: string): Promise<any> =>
      await proposalDb.getProposal(proposalId),

    notifyUserFilter: async (proposal: IProposal): Promise<string[]> => {
      return await getCommonModerators(proposal.commonId);
    },
  },
  [EVENT_TYPES.DISCUSSION_REPORTED]: {
    eventObject: async (discussionId: string): Promise<any> =>
      (await discussionDb.getDiscussion(discussionId, {
        throwOnFailure: false,
      })) || (await proposalDb.getProposal(discussionId)),

    notifyUserFilter: async (discussion: IDiscussion): Promise<string[]> => {
      return await getCommonModerators(discussion.commonId);
    },
  },
  [EVENT_TYPES.FUNDING_REQUEST_INVOICES_NOT_UPLOADED]: {
    eventObject: async (proposalId: string): Promise<any> =>
      await proposalDb.getFundingRequest(proposalId),

    notifyUserFilter: async (
      proposal: IFundingRequestProposal
    ): Promise<string[]> =>
      proposal.invoicesNotUploadedNotificationsCounter <
      NOTIFICATIONS_CONFIG.MAX_INVOICES_NOT_UPLOADED_NOTIFICATIONS_COUNT
        ? [proposal.proposerId]
        : null,
  },
  [EVENT_TYPES.FUNDING_REQUEST_TRANSFER_COMPLETED]: {
    eventObject: async (proposalId: string): Promise<any> =>
      await proposalDb.getFundingRequest(proposalId),

    notifyUserFilter: async (
      proposal: IFundingRequestProposal
    ): Promise<string[]> => [proposal.proposerId],
  },
  [EVENT_TYPES.FUNDING_REQUEST_TRUSTEE_REJECTED]: {
    eventObject: async (proposalId: string): Promise<any> =>
      await proposalDb.getFundingRequest(proposalId),

    notifyUserFilter: async (
      proposal: IFundingRequestProposal
    ): Promise<string[]> => [proposal.proposerId],
  },
};
