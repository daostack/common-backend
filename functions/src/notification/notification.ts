import { getMessaging } from 'firebase-admin/messaging'
import moment from 'moment';

import { getCommonLink } from '../util/getCommonLink';
import { cardDb } from '../payments/db/cards';
import { paymentDb } from '../payments/db/payments';
import { commonsDb } from '../commons/db';
import { env } from '../shared/configs/env';
import { proposalsDb } from '../proposals/db/proposals';
import { subscriptionDb } from '../subscriptions/db';
import { userDb } from '../users/db';
import { discussionMessageDb } from '../discussion/db';
import { discussionDb } from '../discussion/db/index';
import { Common } from '../shared/interfaces/commons/Common';
import { Discussion } from '../shared/interfaces/discussions/Discussion';
import { DiscussionMessage } from '../shared/interfaces/discussions/DiscussionMessage';
import { ICard } from '../shared/interfaces/payments/cards/ICard';
import { Subscription } from '../shared/interfaces/subscriptions/Subscription';
import { User } from '../shared/interfaces/User';
import { IEventObject } from '../shared/interfaces/events/IEventObject';
import { INotification } from '../shared/interfaces/INotification';
import { IDynamicTemplateArgs } from '../shared/interfaces/ISendTemplatedEmailData';
import { EVENT_TYPES } from '../shared/enums/EVENT_TYPES';
import { CURRENCIES, LocaleString, CurrencySymbols } from '../shared/enums/CURRENCIES';
import { NOTIFICATIONS_CONFIG } from '../shared/configs/NOTIFICATIONS_CONFIG';
import { createEvent } from '../util/db/eventDbService';
import { EMAIL_TEMPLATE_IDS } from '../shared/enums/EMAIL_TEMPLATES';
import { testFlag } from './helpers';
import { payoutEmailLogger } from '../payoutLogs/services'
import { createPayoutLog } from '../payoutLogs/business'
import { MemberAdmittance } from '../shared/interfaces/governance/proposals/MemberAdmittance';
import { FundsAllocation } from '../shared/interfaces/governance/proposals/FundsAllocation';
import { FUNDING_ALLOCATION_STATUS } from '../shared/enums/FUNDING_ALLOCATION_STATUS';
import { removeReserveAddBalance } from '../commons/business/balance/removeReserveAddBalance';
import { CommonError } from '../util/errors';
import { AssignCircle } from '../shared/interfaces/governance/proposals/AssignCircle';
import { RemoveCircle } from '../shared/interfaces/governance/proposals/RemoveCircle';
import { CreateCircle } from '../shared/interfaces/governance/proposals/CreateCircle';
import { Survey } from '../shared/interfaces/governance/proposals/Survey';
import { DeleteCommon } from '../shared/interfaces/governance/proposals/DeleteCommon';
import { Payment } from '../shared/interfaces/payments/Payment';
import { getUserFullName } from '../reports/utils/getUserFullName';
import { getProposalLink } from '../util/getProposalLink';
import { formatPrice } from '../reports/utils/formatPrice';
import { getDiscussionLink } from '../util/getDiscussionLink';
import { getDiscussionMessageLink } from '../util/getDiscussionMessageLink';
import { db } from '../settings';
import { COLLECTIONS } from '../shared/enums/COLLECTIONS';

const messaging = getMessaging();

const getNameString = (userData: User) =>
  !userData.firstName && !userData.lastName
    ? 'A Common member'
    : `${userData.firstName || ''} ${userData.lastName || ''}`;

/**
 * Should handle notifying moderators about items being reported
 * 
 * @param  reporter   - the userEntity of the reported
 * @param  commonData - the common data of the reported item's common
 * @param  path       - the path for the notification navigation
 * @param  type       - the type of the item -> discussion, comment, proposals
 */
const notifyModerators = (reporter: User, commonData: Common, path: string, type: string): Record<string, string> => ({
  title: `A ${type} was reported`,
  body: `The member ${getNameString(reporter)} reported a ${type} in "${commonData.name}"`,
  image: commonData.image || '',
  path
})

export const notifyData: Record<string, IEventObject> = {
  [EVENT_TYPES.COMMON_CREATED]: {
    data: async (objectId: string) => {
      const commonData = (await commonsDb.get(objectId, true));
      return {
        commonData,
        userData: await userDb.get(commonData.founderId, true)
      };
    },
    email: ({ commonData, userData }: {
      commonData: Common;
      userData: User;
    }): IDynamicTemplateArgs[] => {
      return [
        {
          dest: userData.email,
          templateId: EMAIL_TEMPLATE_IDS.COMMON_CREATED_USER_EN,
          templateName: "COMMON_CREATED_USER_EN",
          dynamicTemplateData: {
            userName: getNameString(userData),
            commonName: commonData.name,
            commonLink: getCommonLink(commonData.id),
            fromEmail: env.mail.sender,
          }
        },
        {
          dest: env.mail.adminMail,
          templateId: EMAIL_TEMPLATE_IDS.COMMON_CREATED_ADMIN_EN,
          templateName: "COMMON_CREATED_ADMIN_EN",
          dynamicTemplateData: {
            userId: userData.uid,
            commonLink: getCommonLink(commonData.id),
            userName: getNameString(userData),
            userEmail: userData.email,
            commonCreatedOn: new Date().toDateString(),
            logInfo: 'Successfully created common',
            commonId: commonData.id,
            commonName: commonData.name,
            tagline: commonData.byline,
            about: commonData.description,
          }
        }
      ];
    }
  },
  [EVENT_TYPES.REQUEST_TO_JOIN_CREATED]: {
    data: async (proposalId: string) => {
      const proposalData = (await proposalsDb.get(proposalId, true)) as MemberAdmittance;
      return {
        commonData: await commonsDb.get(proposalData.data.args.commonId, true),
        userData: await userDb.get(proposalData.data.args.proposerId, true),
        proposalData
      };
    },
    notification: async ({ commonData, proposalData }: {
      commonData: Common,
      proposalData: MemberAdmittance
    }) => {
      return {
        title: `New members want to join ${commonData.name}`,
        body: 'Your Common has new pending members, view their requests and vote',
        image: commonData.image || '',
        path: `ProposalScreen/${commonData.id}/${proposalData.id}`
      }
    },
    email: ({ commonData, userData }: {
      commonData: Common,
      userData: User,
    }): IDynamicTemplateArgs => {
      return {
        dest: userData.email,
        templateId: EMAIL_TEMPLATE_IDS.REQUEST_TO_JOIN_SUBMITTED_USER_EN,
        templateName: "REQUEST_TO_JOIN_SUBMITTED_USER_EN",
        dynamicTemplateData: {
          userName: getNameString(userData),
          link: getCommonLink(commonData.id),
          commonName: commonData.name,
          fromEmail: env.mail.sender,
        }
      };
    }
  },
  [EVENT_TYPES.FUNDING_REQUEST_CREATED]: {
    data: async (objectId: string) => {
      const proposalData = (await proposalsDb.get(objectId, true)) as FundsAllocation;
      return {
        proposalData,
        commonData: (await commonsDb.get(proposalData.data.args.commonId, true)),
        userData: (await userDb.get(proposalData.data.args.proposerId, true))
      };
    },
    notification: async ({ proposalData, commonData, userData }: {
      proposalData: FundsAllocation;
      commonData: Common;
      userData: User;
    }) => {
      return {
        title: 'A new funding proposal in your Common!',
        body: `Your fellow member ${getNameString(userData)} is asking for ${CurrencySymbols.SHEKEL}${proposalData.data.args.amount / 100} for their proposal in "${commonData.name}". See the proposal and vote.`,
        image: commonData.image || '',
        path: `ProposalScreen/${commonData.id}/${proposalData.id}`
      };
    }

  },
  [EVENT_TYPES.COMMON_WHITELISTED]: {
    data: async (commonId: string) => {
      const commonData = (await commonsDb.get(commonId, true));
      return {
        commonData,
        userData: await userDb.get(commonData.founderId, true)
      };
    },
    notification: async ({ commonData }: {
      commonData: Common;
    }) => {
      return {
        title: 'A new Common was just featured!',
        body: `A new Common was just featured: "${commonData.name}". You might want to check it out.`,
        image: commonData.image || '',
        path: `CommonProfile/${commonData.id}`
      };
    },
    email: ({ commonData, userData }: {
      commonData: Common;
      userData: User;
    }): IDynamicTemplateArgs => {
      return {
        dest: userData.email,
        templateId: EMAIL_TEMPLATE_IDS.COMMON_FEATURED_USER_EN,
        templateName: "COMMON_FEATURED_USER_EN",
        dynamicTemplateData: {
          commonName: commonData.name,
          commonLink: getCommonLink(commonData.id),
          userName: getNameString(userData),
          fromEmail: env.mail.sender,
        }
      };
    }
  },
  [EVENT_TYPES.DISCUSSION_MESSAGE_REPORTED]: {
    data: async (messageId: string) => {
      const discussionMessage = await discussionMessageDb.getDiscussionMessage(messageId, true);
      const commonId = discussionMessage.commonId
        || (await proposalsDb.get(discussionMessage.discussionId, true))?.data.args.commonId;

      const path = discussionMessage.commonId
        ? `Discussions/${commonId}/${discussionMessage.discussionId}`
        : `ProposalScreen/${commonId}/${discussionMessage.discussionId}/1`; // 1 is tabIndex of chats in ProposalScreen

      if (!discussionMessage?.moderation?.reporter)
        throw new CommonError("EVENT_TYPES.DISCUSSION_MESSAGE_REPORTED - discussionMessage?.moderation?.reporter is not defined",
          { discussionMessage, commonId })

      return {
        reporter: (await userDb.get(discussionMessage?.moderation?.reporter, true)),
        commonData: (await commonsDb.get(commonId, true)),
        path
      };
    },
    notification: async ({ reporter, commonData, path }): Promise<Record<string, string>> => notifyModerators(reporter, commonData, path, 'comment'),
    email: ({ commonData, reporter }: {
      commonData: Common;
      reporter: User;
    }): IDynamicTemplateArgs => {
      return {
        dest: env.mail.adminMail,
        templateId: EMAIL_TEMPLATE_IDS.CONTENT_REPORTED_ADMIN_EN,
        templateName: "CONTENT_REPORTED_ADMIN_EN [Discussion message]",
        dynamicTemplateData: {
          commonName: commonData.name,
          commonId: commonData.id,
          commonLink: getCommonLink(commonData.id),
          userName: getNameString(reporter),
          userId: reporter.uid,
          userEmail: reporter.email,
          contentType: 'comment',
        }
      };
    }
  },
  [EVENT_TYPES.PROPOSAL_REPORTED]: {
    data: async (proposalId: string) => {
      const proposalData = (await proposalsDb.get(proposalId, true));
      const commonData = (await commonsDb.get(proposalData.data.args.commonId, true));
      const type = proposalData.type.toString().replace(/_/g, ' ').toLowerCase()

      if (!proposalData?.moderation?.reporter)
        throw new CommonError("EVENT_TYPES.PROPOSAL_REPORTED - proposalData?.moderation?.reporter is not defined",
          { proposalData, commonData })

      return {
        reporter: (await userDb.get(proposalData?.moderation?.reporter, true)),
        commonData,
        path: `ProposalScreen/${commonData.id}/${proposalData.id}`,
        type,
      };
    },
    notification: async ({ reporter, commonData, path, type }): Promise<Record<string, string>> => notifyModerators(reporter, commonData, path, type),
    email: ({ commonData, reporter }: {
      commonData: Common;
      reporter: User;
    }): IDynamicTemplateArgs => {
      return {
        dest: env.mail.adminMail,
        templateId: EMAIL_TEMPLATE_IDS.CONTENT_REPORTED_ADMIN_EN,
        templateName: "CONTENT_REPORTED_ADMIN_EN [Proposal]",
        dynamicTemplateData: {
          commonName: commonData.name,
          commonId: commonData.id,
          commonLink: getCommonLink(commonData.id),
          userName: getNameString(reporter),
          userId: reporter.uid,
          userEmail: reporter.email,
          contentType: 'proposal',
        }
      };
    }
  },
  [EVENT_TYPES.DISCUSSION_REPORTED]: {
    data: async (discussionId: string) => {
      const discussion = (await discussionDb.getDiscussion(discussionId, true));
      const commonId = discussion.commonId;

      const path = `Discussions/${commonId}/${discussionId}`;

      if (!discussion?.moderation?.reporter)
        throw new CommonError("EVENT_TYPES.DISCUSSION_REPORTED - discussion?.moderation?.reporter is not defined",
          { discussion, commonId })

      return {
        discussion,
        reporter: (await userDb.get(discussion?.moderation?.reporter, true)),
        commonData: (await commonsDb.get(commonId, true)),
        path
      };
    },
    notification: async ({ reporter, commonData, path }): Promise<Record<string, string>> => notifyModerators(reporter, commonData, path, 'post'),
    email: ({ commonData, reporter }: {
      commonData: Common;
      reporter: User;
    }): IDynamicTemplateArgs => {
      return {
        dest: env.mail.adminMail,
        templateId: EMAIL_TEMPLATE_IDS.CONTENT_REPORTED_ADMIN_EN,
        templateName: "CONTENT_REPORTED_ADMIN_EN [Discussion]",
        dynamicTemplateData: {
          commonName: commonData.name,
          commonId: commonData.id,
          commonLink: getCommonLink(commonData.id),
          userName: getNameString(reporter),
          userId: reporter.uid,
          userEmail: reporter.email,
          contentType: 'post',
        }
      };
    }
  },
  [EVENT_TYPES.FUNDING_REQUEST_ACCEPTED]: {
    data: async (objectId: string) => {
      const proposalData = (await proposalsDb.get(objectId, true)) as FundsAllocation;

      const commonData = await commonsDb.get(proposalData.data.args.commonId, true);

      const proposalOwnerData = await userDb.get(proposalData.data.args.proposerId, true)

      return {
        proposalData,
        commonData,
        proposalOwnerData,
        proposalFundsRecipient: proposalData.data.args.otherMemberId ? (await userDb.get(proposalData.data.args.otherMemberId, true)) : proposalOwnerData
      };
    },
    notification: async ({ proposalData, commonData }: {
      proposalData: FundsAllocation;
      commonData: Common;
    }) => {
      return {
        title: 'New mention',
        body: 'Your proposal was approved!',
        image: commonData.image || '',
        path: `Explore/${commonData.id}/${proposalData.id}`
      };
    },
    email: ({ proposalOwnerData, proposalData, commonData, proposalFundsRecipient }: {
      proposalOwnerData: User;
      proposalFundsRecipient: User;
      proposalData: FundsAllocation;
      commonData: Common;
    }): IDynamicTemplateArgs[] => {
      const from = proposalData.data.args.amount === 0 ? env.mail.sender : env.mail.payoutEmail;
      return [
        ...(!proposalData.data.args.subcommonId && proposalData.data.args.amount ? [{
          dest: proposalFundsRecipient.email,
          from,
          bcc: [env.mail.payoutEmail],
          templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_ACCEPTED_USER_EN,
          templateName: "FUNDING_REQUEST_ACCEPTED_USER_EN",
          dynamicTemplateData: {
            testFlag: testFlag(),
            proposerName: getNameString(proposalFundsRecipient),
            proposal: proposalData.data.args.title,
            proposalId: proposalData.id,
            fundingAmount: (proposalData.data.args.amount / 100).toLocaleString(LocaleString.il, {
              style: 'currency',
              currency: CURRENCIES.ILS
            }),
            commonName: commonData.name,
            fromEmail: from,
            uploadInvoicesPageLink: `${env.endpoints.appDomain}/invoices/submission/${proposalData.id}`,
          },
          cbFunction: payoutEmailLogger
        }] : [{
          dest: proposalOwnerData.email,
          from,
          bcc: [env.mail.payoutEmail],
          templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_ACCEPTED_ZERO_AMOUNT_USER_EN,
          templateName: "FUNDING_REQUEST_ACCEPTED_ZERO_AMOUNT_USER_EN",
          dynamicTemplateData: {
            testFlag: testFlag(),
            userName: getNameString(proposalOwnerData),
            proposal: proposalData.data.args.title,
            proposalId: proposalData.id,
            commonName: commonData.name,
            fromEmail: from
          },
          cbFunction: payoutEmailLogger
        }]),
        {
          dest: env.mail.adminMail,
          templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_ACCEPTED_ADMIN_EN,
          templateName: "FUNDING_REQUEST_ACCEPTED_ADMIN_EN",
          dynamicTemplateData: {
            testFlag: testFlag(),
            commonName: commonData.name,
            commonLink: getCommonLink(commonData.id),
            commonBalance: (commonData.balance / 100).toLocaleString(LocaleString.il, { style: 'currency', currency: CURRENCIES.ILS }),
            commonId: commonData.id,
            proposalId: proposalData.id,
            userName: getNameString(proposalOwnerData),
            userEmail: proposalOwnerData.email,
            userId: proposalOwnerData.uid,
            fundingAmount: (proposalData.data.args.amount / 100).toLocaleString(LocaleString.il, {
              style: 'currency',
              currency: CURRENCIES.ILS
            }),
            submittedOn: proposalData.createdAt.toDate(),
            passedOn: new Date(),
            log: 'Funding request accepted'
          },
          cbFunction: payoutEmailLogger
        }
      ];
    }
  },
  [EVENT_TYPES.FUNDING_REQUEST_ACCEPTED_INSUFFICIENT_FUNDS]: {
    data: async (objectId: string): Promise<any> => {
      const proposal = await proposalsDb.get(objectId, true);
      const common = await commonsDb.get(proposal.data.args.commonId, true);
      const user = (await userDb.get(proposal.data.args.proposerId, true));

      return {
        user,
        common,
        proposal
      };
    },
    email: ({ user, proposal, common }: {
      user: User;
      proposal: FundsAllocation;
      common: Common;
    }): IDynamicTemplateArgs => ({
      dest: user.email,
      templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_ACCEPTED_INSUFFICIENT_FUNDS_USER_EN,
      templateName: "FUNDING_REQUEST_ACCEPTED_INSUFFICIENT_FUNDS_USER_EN",
      dynamicTemplateData: {
        testFlag: testFlag(),
        firstName: user.firstName,
        commonName: common.name,
        proposalName: proposal.data.args.title,
        amountRequested: (proposal.data.args.amount / 100)
          .toLocaleString(LocaleString.il, { style: 'currency', currency: CURRENCIES.ILS }),
        commonBalance: (common.balance / 100)
          .toLocaleString(LocaleString.il, { style: 'currency', currency: CURRENCIES.ILS }),
        fromEmail: env.mail.sender,
      }
    })
  },
  [EVENT_TYPES.COMMON_MEMBER_ADDED]: {
    data: async (proposalId: string) => {
      const proposalData = (await proposalsDb.get(proposalId, true)) as MemberAdmittance;
      return {
        commonData: (await commonsDb.get(proposalData.data.args.commonId, true)),
        userData: (await userDb.get(proposalData.data.args.proposerId, true))
      };
    },
    notification: async ({ commonData }: {
      commonData: Common;
    }): Promise<Record<string, string>> => {
      return {
        title: 'Congrats!',
        body: `Your request to join "${commonData.name}" was accepted, you are now a member!`,
        image: commonData.image || '',
        path: `CommonProfile/${commonData.id}`
      }
    },
    email: ({ commonData, userData }: {
      commonData: Common;
      userData: User;
    }): IDynamicTemplateArgs => {
      return {
        dest: userData.email,
        bcc: [env.mail.sender],
        templateId: EMAIL_TEMPLATE_IDS.COMMON_MEMBER_ADDED_USER_EN,
        templateName: "COMMON_MEMBER_ADDED_USER_EN",
        dynamicTemplateData: {
          userName: getNameString(userData),
          commonLink: getCommonLink(commonData.id),
          commonName: commonData.name,
          fromEmail: env.mail.sender,
        }
      };
    }
  },
  [EVENT_TYPES.REQUEST_TO_JOIN_REJECTED]: {
    data: async (objectId: string) => {
      const proposalData = (await proposalsDb.get(objectId, true));
      return {
        commonData: (await commonsDb.get(proposalData.data.args.commonId, true))
      };
    },
    notification: async ({ commonData }: {
      commonData: Common;
    }): Promise<Record<string, string>> => {
      return {
        title: `Bad news, your request to join "${commonData.name}" was rejected.`,
        body: `Don't give up, there are plenty of other Commons you can join.`,
        image: commonData.image || '',
        path: `CommonProfile/${commonData.id}`
      };
    }
  },
  [EVENT_TYPES.MESSAGE_CREATED]: {
    data: async (messageId: string) => {
      const discussionMessage = await discussionMessageDb.getDiscussionMessage(messageId, true);
      const discussion = await discussionDb.getDiscussion(discussionMessage.discussionId, true);
      const commonId = discussionMessage.commonId
        || (await proposalsDb.get(discussionMessage.discussionId, true))?.data.args.commonId;

      const path = discussionMessage.commonId
        ? `Discussions/${commonId}/${discussionMessage.discussionId}`
        : `ProposalScreen/${commonId}/${discussionMessage.discussionId}/1`; // 1 is tabIndex of chats in ProposalScreen

      let reciever = undefined;

      try {
        if (discussionMessage.parentId) {
          const recieverId = (await discussionMessageDb.getDiscussionMessage(discussionMessage.parentId, true)).ownerId
          reciever = await userDb.get(recieverId, true)
        };

      } catch (e) { logger.error('reciever not found', { discussionMessage }) }

      return {
        sender: (await userDb.get(discussionMessage.ownerId, true)),
        reciever,
        discussionMessage,
        commonData: (await commonsDb.get(commonId, true)),
        path,
        discussion
      };
    },
    notification: async ({ sender, commonData, path }: {
      sender: User;
      commonData: Common;
      path: string;
    }): Promise<Record<string, string>> => (
      {
        title: `New comment!`,
        body: `The member ${getNameString(sender)} commented in "${commonData.name}"`,
        image: commonData.image || '',
        path
      }
    ),
    email: ({ sender, commonData, reciever, discussionMessage, discussion }: {
      sender: User;
      commonData: Common;
      reciever: User | undefined,
      discussionMessage: DiscussionMessage
      discussion: Discussion
    }): IDynamicTemplateArgs => {
      const dest = reciever ? reciever.email : env.mail.sender
      const bcc = []
      if (reciever) bcc.push(env.mail.sender)
      return {
        dest,
        bcc,
        templateId: EMAIL_TEMPLATE_IDS.REPLY_ON_MY_MESSAGE,
        templateName: "REPLY_ON_MY_MESSAGE",
        dynamicTemplateData: {
          userName: reciever ? getUserFullName(reciever) : 'Admin',
          commonName: commonData.name,
          discussionName: discussion.title,
          replyUser: getUserFullName(sender),
          messageLink: getDiscussionMessageLink(discussionMessage.id),
          messageContent: discussionMessage.text
        }
      }
    }
  },
  [EVENT_TYPES.DISCUSSION_CREATED]: {
    data: async (discussionId: string) => {
      const discussion = (await discussionDb.getDiscussion(discussionId, true));
      const commonId = discussion.commonId;
      const path = `Discussions/${commonId}/${discussionId}`;
      return {
        discussion,
        creator: (await userDb.get(discussion.ownerId, true)),
        commonData: (await commonsDb.get(commonId, true)),
        path
      };
    },
    notification: async ({ discussion, creator, commonData, path }: {
      discussion: Discussion;
      creator: User;
      commonData: Common;
      path: string;
    }): Promise<Record<string, string>> => (
      {
        title: `New post in ${commonData.name}`,
        body: `By ${getNameString(creator)}: "${discussion.title}"`,
        image: commonData.image || '',
        path
      }
    ),
    email: ({
      discussion,
      creator,
      commonData
    }: {
      discussion: Discussion,
      creator: User,
      commonData: Common
    }): IDynamicTemplateArgs => ({
      dest: creator.email,
      bcc: [env.mail.sender],
      templateId: EMAIL_TEMPLATE_IDS.NEW_DISCUSSION_CREATED,
      templateName: "NEW_DISCUSSION_CREATED",
      dynamicTemplateData: {
        "userName": getUserFullName(creator),
        "commonName": commonData.name,
        "discussionName": discussion.title,
        "discussionLink": getDiscussionLink(discussion.id)
      }
    })
  },
  [EVENT_TYPES.PAYMENT_FAILED]: {
    data: async (proposalId: string) => {
      const proposalData = (await proposalsDb.get(proposalId, true)) as FundsAllocation;
      return {
        commonData: (await commonsDb.get(proposalData.data.args.commonId, true)),
        userData: (await userDb.get(proposalData.data.args.proposerId, true))
      };
    },
    email: ({ commonData, userData }: {
      commonData: Common;
      userData: User;
    }): IDynamicTemplateArgs => {
      return {
        dest: userData.email,
        templateId: EMAIL_TEMPLATE_IDS.JOINED_COMMON_BUT_PAYMENT_FAILED_USER_EN,
        templateName: "JOINED_COMMON_BUT_PAYMENT_FAILED_USER_EN",
        dynamicTemplateData: {
          userName: getNameString(userData),
          commonLink: getCommonLink(commonData.id),
          commonName: commonData.name,
          fromEmail: env.mail.payoutEmail,
        }
      };
    }
  },
  [EVENT_TYPES.SUBSCRIPTION_CANCELED_BY_PAYMENT_FAILURE]: {
    data: async (subscriptionId: string) => {
      const subscription = await subscriptionDb.get(subscriptionId, true);
      const user = await userDb.get(subscription.userId, true);
      const common = await commonsDb.get(subscription.commonId, true);

      return {
        common,
        user
      };
    },
    email: ({ user, common }: {
      user: User;
      common: Common;
    }): IDynamicTemplateArgs => ({
      dest: user.email,
      templateId: EMAIL_TEMPLATE_IDS.SUBSCRIPTION_CHARGE_FAILED_USER_EN,
      templateName: "SUBSCRIPTION_CHARGE_FAILED_USER_EN",
      dynamicTemplateData: {
        firstName: user.firstName,
        commonName: common.name,
        commonLink: getCommonLink(common.id),
        fromEmail: env.mail.payoutEmail,
      }
    })
  },
  [EVENT_TYPES.SUBSCRIPTION_CANCELED_BY_USER]: {
    data: async (subscriptionId: string) => {
      const subscription = await subscriptionDb.get(subscriptionId, true);
      const user = await userDb.get(subscription.userId, true);
      const common = await commonsDb.get(subscription.commonId, true);

      return {
        subscription,
        user,
        common
      };
    },
    email: ({ subscription, user, common }: {
      subscription: Subscription;
      user: User;
      common: Common;
    }): IDynamicTemplateArgs => ({
      dest: user.email,
      templateId: EMAIL_TEMPLATE_IDS.SUBSCRIPTION_CANCELED_USER_EN,
      templateName: 'SUBSCRIPTION_CANCELED_USER_EN',
      dynamicTemplateData: {
        firstName: user.firstName,
        dueDate: moment(subscription.dueDate.toDate()).format('MMMM D, YYYY'),
        commonName: common.name,
        commonLink: getCommonLink(common.id),
        fromEmail: env.mail.payoutEmail,
      }
    })
  },
  [EVENT_TYPES.SUBSCRIPTION_PAYMENT_CONFIRMED]: {
    data: async (paymentId: string) => {
      const payment = await paymentDb.get(paymentId, true);
      const card = await cardDb.get(payment.source.id);

      if (!payment.subscriptionId)
        throw new CommonError("recieved `EVENT_TYPES.SUBSCRIPTION_PAYMENT_CONFIRMED` for payment that doesnt have subscription id", { paymentId })

      const subscription = await subscriptionDb.get(payment.subscriptionId, true);
      const user = await userDb.get(subscription.userId, true);
      const common = await commonsDb.get(subscription.commonId, true);

      return {
        subscription,
        user,
        card,
        common
      };
    },
    email: ({ subscription, user, card, common }: {
      subscription: Subscription;
      user: User;
      card: ICard;
      common: Common;
    }): IDynamicTemplateArgs[] => ([{
      dest: user.email,
      templateId: EMAIL_TEMPLATE_IDS.SUBSCRIPTION_CHARGE_SUCCESS_USER_EN,
      templateName: "SUBSCRIPTION_CHARGE_SUCCESS_USER_EN",
      dynamicTemplateData: {
        firstName: user.firstName,
        commonName: common.name,
        commonLink: getCommonLink(subscription.commonId),
        chargeDate: moment(new Date()).format('MMMM D, YYYY'),
        lastDigits: card.metadata.digits,
        chargeAmount: (subscription.price.amount / 100).toLocaleString(LocaleString.il, { style: 'currency', currency: subscription.price.currency }),
        fromEmail: env.mail.payoutEmail,
      }
    },
    {
      dest: env.mail.sender,
      templateId: EMAIL_TEMPLATE_IDS.USER_CONTRIBUTED_ADMIN,
      templateName: "USER_CONTRIBUTED_ADMIN",
      dynamicTemplateData: {
        firstName: user.firstName,
        commonName: common.name,
        commonLink: getCommonLink(subscription.commonId),
        chargeDate: moment(new Date()).format('MMMM D, YYYY'),
        lastDigits: card.metadata.digits,
        chargeAmount: (subscription.price.amount / 100).toLocaleString(LocaleString.il, { style: 'currency', currency: subscription.price.currency }),
        fromEmail: env.mail.payoutEmail,
      }
    }
    ])
  },
  [EVENT_TYPES.PAYMENT_CONFIRMED]: {
    data: async (paymentId: string) => {
      const payment = await paymentDb.get(paymentId, true);
      const card = await cardDb.get(payment.source.id);

      const user = await userDb.get(payment.userId, true);
      const common = await commonsDb.get(payment.commonId, true);

      return {
        payment,
        user,
        card,
        common
      };
    },
    email: ({ payment, user, card, common }: {
      payment: Payment;
      user: User;
      card: ICard;
      common: Common;
    }): IDynamicTemplateArgs => ({
      dest: env.mail.sender,
      templateId: EMAIL_TEMPLATE_IDS.USER_CONTRIBUTED_ADMIN,
      templateName: "USER_CONTRIBUTED_ADMIN",
      dynamicTemplateData: {
        firstName: user.firstName,
        commonName: common.name,
        commonLink: getCommonLink(payment.commonId),
        chargeDate: moment(new Date()).format('MMMM D, YYYY'),
        lastDigits: card.metadata.digits,
        chargeAmount: (payment.price.amount / 100).toLocaleString(LocaleString.il, { style: 'currency', currency: payment.price.currency }),
        fromEmail: env.mail.payoutEmail,
      }
    })
  },
  [EVENT_TYPES.FUNDING_REQUEST_INVOICES_NOT_UPLOADED]: {
    data: async (objectId: string) => {

      const { data: { tracker: { invoicesNotUploadedNotificationsCounter }, args: { proposerId } } } =
        await proposalsDb.get(objectId, true) as FundsAllocation;

      const proposal = await proposalsDb.update(
        objectId,
        {
          data: {
            tracker: {
              invoicesNotUploadedNotificationsCounter: invoicesNotUploadedNotificationsCounter + 1
            }
          },
        }) as FundsAllocation;

      createPayoutLog({ proposalId: objectId, description: 'Weekly cron: still no invoice uploaded', data: { proposal } })

      if (proposal.data.tracker.invoicesNotUploadedNotificationsCounter > NOTIFICATIONS_CONFIG.MAX_INVOICES_NOT_UPLOADED_NOTIFICATIONS_COUNT) {
        createPayoutLog({ proposalId: objectId, description: 'Weekly cron: time to upload the invoices has expired', data: { proposal } })
        await proposalsDb.update(
          objectId,
          {
            data: {
              tracker: {
                status: FUNDING_ALLOCATION_STATUS.EXPIRED_INVOICES_NOT_UPLOADED
              }
            }
          }) as FundsAllocation;

        await removeReserveAddBalance({ commonId: proposal.data.args.commonId, amount: proposal.data.args.amount });

        await createEvent({
          objectId,
          userId: proposerId,
          type: EVENT_TYPES.FUNDING_REQUEST_REJECTED,
        });

        return null;
      }

      const proposalOwnerData = await userDb.get(proposal.data.args.proposerId, true)


      return {
        proposalData: proposal,
        proposerData: proposalOwnerData,
        proposalFundsRecipient: proposal.data.args.otherMemberId ? (await userDb.get(proposal.data.args.otherMemberId, true)) : proposalOwnerData
      };
    },
    notification: async ({ proposalData }: {
      proposalData: FundsAllocation;
    }) => {
      return {
        title: 'You haven\'t uploaded the invoices!',
        body: `Your funding proposal (${proposalData.data.args.title}) was approved but you still didn't upload any invoices to make the transfer.`,
        image: '',
        path: `${env.endpoints.appDomain}/invoices/submission/${proposalData.id}`,
      };
    },
    email: (
      eventNotifyData:
        {
          proposerData: User;
          proposalFundsRecipient: User;
          proposalData: FundsAllocation;
        }
        | null
    ): IDynamicTemplateArgs => {
      if (!eventNotifyData) throw new CommonError("eventNotifyData is undefined", { eventNotifyData });

      const { proposalData, proposalFundsRecipient } = eventNotifyData;

      return {
        dest: proposalFundsRecipient.email,
        from: env.mail.payoutEmail,
        bcc: [env.mail.adminMail],
        templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_INVOICES_NOT_UPLOADED_REMINDER_USER_ADMIN_EN,
        templateName: "FUNDING_REQUEST_INVOICES_NOT_UPLOADED_REMINDER_USER_ADMIN_EN",
        dynamicTemplateData: {
          proposerName: getNameString(proposalFundsRecipient),
          proposalName: proposalData.data.args.title,
          proposalId: proposalData.id,
          uploadInvoicesPageLink: `${env.endpoints.appDomain}/invoices/submission/${proposalData.id}`,
        },
        cbFunction: payoutEmailLogger
      }
    }
  },
  [EVENT_TYPES.FUNDING_REQUEST_TRANSFER_COMPLETED]: {
    data: async (objectId: string) => {
      const proposalData = await proposalsDb.get(objectId, true) as FundsAllocation;
      const commonData = await commonsDb.get(proposalData.data.args.commonId, true);

      const proposalOwnerData = await userDb.get(proposalData.data.args.proposerId, true)

      return {
        proposalOwnerData,
        proposalFundsRecipient: proposalData.data.args.otherMemberId ? (await userDb.get(proposalData.data.args.otherMemberId, true)) : proposalOwnerData,
        commonOwnerData: (await userDb.get(commonData.founderId, true)),
        proposalData
      };
    },
    email: ({ commonOwnerData, proposalData, proposalFundsRecipient }: {
      proposalOwnerData: User;
      commonOwnerData: User;
      proposalFundsRecipient: User;
      proposalData: FundsAllocation;
    }): IDynamicTemplateArgs[] => {

      return [
        {
          dest: proposalFundsRecipient.email,
          from: env.mail.payoutEmail,
          templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_TRANSFER_COMPLETED_USER_EN,
          templateName: "FUNDING_REQUEST_TRANSFER_COMPLETED_USER_EN",
          dynamicTemplateData: {
            userName: getNameString(proposalFundsRecipient),
            userId: proposalFundsRecipient.uid,
            proposalName: proposalData.data.args.title,
            proposalId: proposalData.id
          }
        },
        {
          dest: commonOwnerData.email,
          from: env.mail.payoutEmail,
          templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_TRANSFER_COMPLETED_COMMON_OWNER_EN,
          templateName: "FUNDING_REQUEST_TRANSFER_COMPLETED_COMMON_OWNER_EN",
          dynamicTemplateData: {
            userName: getNameString(commonOwnerData),
            proposalName: proposalData.data.args.title,
            proposalId: proposalData.id,
            commonId: proposalData.data.args.commonId
          },
        },
        {
          dest: env.mail.adminMail,
          templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_TRANSFER_COMPLETED_ADMIN_EN,
          templateName: "FUNDING_REQUEST_TRANSFER_COMPLETED_ADMIN_EN",
          dynamicTemplateData: {
            proposalName: proposalData.data.args.title,
            proposalId: proposalData.id,
            proposerId: proposalData.data.args.proposerId,
            commonId: proposalData.data.args.commonId
          }
        }
      ];
    }
  },
  [EVENT_TYPES.FUNDING_REQUEST_REJECTED]: {
    data: async (objectId: string) => {
      const proposalData = (await proposalsDb.get(objectId, true)) as FundsAllocation;

      return {
        proposalData,
        commonData: (await commonsDb.get(proposalData.data.args.commonId, true)),
        proposerData: (await userDb.get(proposalData.data.args.proposerId, true)),
      };
    },
    notification: async ({ proposalData, commonData }: {
      proposalData: FundsAllocation;
      commonData: Common
    }) => {
      return {
        title: 'New mention',
        body: 'Your proposal was rejected!',
        image: commonData.image || '',
        path: `Explore/${commonData.id}/${proposalData.id}`,
        type: EVENT_TYPES.FUNDING_REQUEST_REJECTED
      };
    },
  },
  [EVENT_TYPES.FUNDING_REQUEST_TRUSTEE_REJECTED]: {
    data: async (objectId: string) => {
      const proposalData = (await proposalsDb.get(objectId, true)) as FundsAllocation;

      return {
        proposalData,
        proposerData: (await userDb.get(proposalData.data.args.proposerId, true)),
      };
    },
    notification: async ({ proposalData }: {
      proposalData: FundsAllocation;
    }) => {
      return {
        title: 'Invoices were rejected.',
        body: `Proposal: ${proposalData.data.args.title}, please reupload.`,
        image: '',
        path: `${env.endpoints.appDomain}/invoices/submission/${proposalData.id}`,
      };
    },
    email: ({ proposerData, proposalData }: {
      proposerData: User;
      proposalData: FundsAllocation;
    }): IDynamicTemplateArgs[] => {

      return [
        {
          dest: proposerData.email,
          from: env.mail.payoutEmail,
          templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_INVOICES_REJECTED_USER_EN,
          templateName: "FUNDING_REQUEST_INVOICES_REJECTED_USER_EN",
          dynamicTemplateData: {
            proposalId: proposalData.id,
            proposerName: getNameString(proposerData),
            uploadInvoicesPageLink: `${env.endpoints.appDomain}/invoices/submission/${proposalData.id}`,
            rejectionReason: proposalData.data.legal.payoutDocsRejectionReason,
            proposalName: proposalData.data.args.title
          },
        },
        {
          dest: env.mail.adminMail,
          templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_INVOICES_REJECTED_ADMIN_EN,
          templateName: "FUNDING_REQUEST_INVOICES_REJECTED_ADMIN_EN",
          dynamicTemplateData: {
            proposalId: proposalData.id,
            proposerEmail: proposerData.email,
            proposerId: proposerData.uid,
            rejectionReason: proposalData.data.legal.payoutDocsRejectionReason,
            proposalName: proposalData.data.args.title
          }
        }
      ];
    }
  },

  [EVENT_TYPES.PAYME_SELLER_VALIDATION_WARNING]: {
    data: async (userId: string) => {
      const user = await userDb.get(userId, true);
      return {
        user
      };
    },
    email: ({ user }: {
      user: User;
    }): IDynamicTemplateArgs => ({
      dest: user.email,
      templateId: EMAIL_TEMPLATE_IDS.PAYME_SELLER_VALIDATION_WARNING_USER_EN,
      templateName: 'PAYME_SELLER_VALIDATION_WARNING_USER_EN',
      dynamicTemplateData: {
        firstName: user.firstName,
        fromEmail: env.mail.payoutEmail,
      }
    })
  },

  [EVENT_TYPES.PAYME_SELLER_VALIDATION_REJECTED]: {
    data: async (userId: string) => {
      const user = await userDb.get(userId, true);
      return {
        user
      };
    },
    email: ({ user }: {
      user: User;
    }): IDynamicTemplateArgs => ({
      dest: user.email,
      templateId: EMAIL_TEMPLATE_IDS.PAYME_SELLER_VALIDATION_REJECTED_USER_EN,
      templateName: 'PAYME_SELLER_VALIDATION_REJECTED_USER_EN',
      dynamicTemplateData: {
        firstName: user.firstName,
        fromEmail: env.mail.payoutEmail,
      }
    })
  },

  [EVENT_TYPES.ASSIGN_CIRCLE_PROPOSAL_ACCEPTED]: {
    data: async (proposalId: string) => {
      const proposal = await proposalsDb.get(proposalId, true) as AssignCircle
      const proposer = await userDb.get(proposal.data.args.proposerId, true);
      const common = await commonsDb.get(proposal.data.args.commonId, true);

      return {
        proposer,
        proposal,
        common
      }
    },

    email: ({
      proposer,
      proposal,
      common
    }: {
      proposer: User,
      proposal: AssignCircle,
      common: Common
    }): IDynamicTemplateArgs => ({
      dest: proposer.email,
      bcc: [env.mail.sender],
      templateId: EMAIL_TEMPLATE_IDS.PROPOSAL_ACCEPTED_USER,
      templateName: 'PROPOSAL_ACCEPTED_USER',
      dynamicTemplateData: {
        "proposerName": getUserFullName(proposer),
        "proposalTitle": proposal.data.args.title,
        "commonName": common.name,
        "proposalLink": getProposalLink(proposal.id)
      }
    })
  },


  [EVENT_TYPES.REMOVE_CIRCLE_PROPOSAL_ACCEPTED]: {
    data: async (proposalId: string) => {
      const proposal = await proposalsDb.get(proposalId, true) as RemoveCircle
      const proposer = await userDb.get(proposal.data.args.proposerId, true);
      const common = await commonsDb.get(proposal.data.args.commonId, true);

      return {
        proposer,
        proposal,
        common
      }
    },

    email: ({
      proposer,
      proposal,
      common
    }: {
      proposer: User,
      proposal: RemoveCircle,
      common: Common
    }): IDynamicTemplateArgs => ({
      dest: proposer.email,
      bcc: [env.mail.sender],
      templateId: EMAIL_TEMPLATE_IDS.PROPOSAL_ACCEPTED_USER,
      templateName: 'PROPOSAL_ACCEPTED_USER',
      dynamicTemplateData: {
        "proposerName": getUserFullName(proposer),
        "proposalTitle": proposal.data.args.title,
        "commonName": common.name,
        "proposalLink": getProposalLink(proposal.id)
      }
    })
  },


  [EVENT_TYPES.CREATE_CIRCLE_PROPOSAL_ACCEPTED]: {
    data: async (proposalId: string) => {
      const proposal = await proposalsDb.get(proposalId, true) as CreateCircle
      const proposer = await userDb.get(proposal.data.args.proposerId, true);
      const common = await commonsDb.get(proposal.data.args.commonId, true);

      return {
        proposer,
        proposal,
        common
      }
    },

    email: ({
      proposer,
      proposal,
      common
    }: {
      proposer: User,
      proposal: CreateCircle,
      common: Common
    }): IDynamicTemplateArgs => ({
      dest: proposer.email,
      bcc: [env.mail.sender],
      templateId: EMAIL_TEMPLATE_IDS.PROPOSAL_ACCEPTED_USER,
      templateName: 'PROPOSAL_ACCEPTED_USER',
      dynamicTemplateData: {
        "proposerName": getUserFullName(proposer),
        "proposalTitle": proposal.data.args.title,
        "commonName": common.name,
        "proposalLink": getProposalLink(proposal.id)
      }
    })
  },

  [EVENT_TYPES.SURVEY_ACCEPTED]: {
    data: async (proposalId: string) => {
      const proposal = await proposalsDb.get(proposalId, true) as Survey
      const proposer = await userDb.get(proposal.data.args.proposerId, true);
      const common = await commonsDb.get(proposal.data.args.commonId, true);

      return {
        proposer,
        proposal,
        common
      }
    },

    email: ({
      proposer,
      proposal,
      common
    }: {
      proposer: User,
      proposal: Survey,
      common: Common
    }): IDynamicTemplateArgs => ({
      dest: proposer.email,
      bcc: [env.mail.sender],
      templateId: EMAIL_TEMPLATE_IDS.PROPOSAL_ACCEPTED_USER,
      templateName: 'PROPOSAL_ACCEPTED_USER',
      dynamicTemplateData: {
        "proposerName": getUserFullName(proposer),
        "proposalTitle": proposal.data.args.title,
        "commonName": common.name,
        "proposalLink": getProposalLink(proposal.id)
      }
    })
  },

  [EVENT_TYPES.DELETE_COMMON_PROPOSAL_ACCEPTED]: {
    data: async (proposalId: string) => {
      const proposal = await proposalsDb.get(proposalId, true) as DeleteCommon
      const proposer = await userDb.get(proposal.data.args.proposerId, true);
      const common = await commonsDb.get(proposal.data.args.commonId, true);

      return {
        proposer,
        proposal,
        common
      }
    },

    email: ({
      proposer,
      proposal,
      common
    }: {
      proposer: User,
      proposal: DeleteCommon,
      common: Common
    }): IDynamicTemplateArgs => ({
      dest: proposer.email,
      bcc: [env.mail.sender],
      templateId: EMAIL_TEMPLATE_IDS.PROPOSAL_ACCEPTED_USER,
      templateName: 'PROPOSAL_ACCEPTED_USER',
      dynamicTemplateData: {
        "proposerName": getUserFullName(proposer),
        "proposalTitle": proposal.data.args.title,
        "commonName": common.name,
        "proposalLink": getProposalLink(proposal.id)
      }
    })
  },

  [EVENT_TYPES.USER_COMPLETED_SUPPORTERS_FLOW]: {
    data: async (proposalId: string) => {
      const proposal = await proposalsDb.get(proposalId, true) as MemberAdmittance
      const proposer = await userDb.get(proposal.data.args.proposerId, true);
      const common = await commonsDb.get(proposal.data.args.commonId, true);
      const payment = proposal.data?.paymentId ? await paymentDb.get(proposal.data.paymentId, false) : undefined

      const [supportersFlowData] = (await db.collection(COLLECTIONS.SupportersFlowTracker).where("memberAdmittaceProposalId", "==", proposal.id).get()).docs

      return {
        proposer,
        common,
        proposal,
        payment,
        supportersFlowData
      }
    },
    email: ({
      proposer,
      common,
      payment,
      supportersFlowData
    }: {
      proposer: User,
      common: Common,
      proposal: MemberAdmittance,
      payment: Payment | undefined,
      supportersFlowData: {
        userWhatsapp: boolean,
        receiveEmails: boolean
      } | undefined
    }): IDynamicTemplateArgs[] => [
        {
          dest: proposer.email,
          bcc: [env.mail.sender],
          templateId: EMAIL_TEMPLATE_IDS.USER_COMPLETED_SUPPORTERS_FLOW,
          templateName: "USER_COMPLETED_SUPPORTERS_FLOW",
          dynamicTemplateData: {
            "userName": getUserFullName(proposer),
            "commonName": common.name,
            "supportSum": payment ? formatPrice(payment.price) : 0,
            "transactionId": payment ? payment.id : "-"
          }
        },
        {
          dest: env.mail.sender,
          templateId: EMAIL_TEMPLATE_IDS.USER_COMPLETED_SUPPORTERS_FLOW_ADMIN,
          templateName: "USER_COMPLETED_SUPPORTERS_FLOW_ADMIN",
          dynamicTemplateData: {
            userName: getUserFullName(proposer),
            commonName: common.name,
            supportSum: payment ? formatPrice(payment.price) : 0,
            transactionId: payment ? payment.id : '',
            userEmail: proposer.email,
            userCountry: proposer.country,
            userPhone: proposer.phoneNumber,
            userAbout: '',
            userIntro: proposer.intro,
            receiveEmails: supportersFlowData?.receiveEmails,
            userWhatsapp: supportersFlowData?.userWhatsapp
          }
        }
      ]
  },
};

export default new class Notification implements INotification {
  send = async (
    tokens: string[],
    title: string,
    body: string,
    image = '',
    path: string,
    options = {
      contentAvailable: true,
      mutableContent: true,
      priority: 'high',
    }
  ): Promise<void> => {
    const payload = {
      data: {
        path,
      },
      notification: {
        title,
        body,
        image,
      }
    };

    // sendToDevice cannot have an empty tokens array
    if (tokens.length > 0) {
      const messageSent = await messaging.sendToDevice(tokens, payload, options);

      logger.debug('Send Success', messageSent);
    }
  }
};
