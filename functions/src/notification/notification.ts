import admin from 'firebase-admin';
import moment from 'moment';

import { cardDb } from '../payments/db/cards';
import { paymentDb } from '../payments/db/payments';
import { commonsDb } from '../commons/db';
import { env } from '../shared/configs/env';
import { proposalsDb } from '../proposals/db';
import { subscriptionDb } from '../subscriptions/db';
import { userDb } from '../users/db';
import { getDiscussionMessageById } from '../util/db/discussionMessagesDb';
import { getUserById } from '../util/db/userDbService';
import { discussionDb } from '../discussion/database';
import { Utils } from '../util/util';
import { Common } from '../shared/interfaces/commons/Common';
import { IDiscussion } from '../shared/interfaces/discussions/IDiscussion';
import { ICard } from '../shared/interfaces/payments/cards/ICard';
import { ISubscription } from '../shared/interfaces/subscriptions/ISubscription';
import { IUser } from '../shared/interfaces/IUser';
import { IEventObject } from '../shared/interfaces/events/IEventObject';
import { INotification } from '../shared/interfaces/INotification';
import { ICardMetadata } from '../shared/interfaces/payments/cards/ICardMetadata';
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

const messaging = admin.messaging();

const getNameString = (userData: IUser) =>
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
const notifyModerators = (reporter: IUser, commonData: Common, path: string, type: string): Record<string, string> => ({
  title: `A ${type} was reported`,
  body: `The member ${getNameString(reporter)} reported a ${type} in "${commonData.name}"`,
  image: commonData.image || '',
  path
})

export const notifyData: Record<string, IEventObject> = {
  [EVENT_TYPES.COMMON_CREATED]: {
    data: async (objectId: string): Promise<Record<string, any>> => {
      const commonData = (await commonsDb.get(objectId));
      return {
        commonData,
        userData: (await getUserById(commonData.founderId)).data()
      };
    },
    email: ({ commonData, userData }: {
      commonData: Common;
      userData: IUser;
    }): IDynamicTemplateArgs[] => {
      return [
        {
          dest: userData.email,
          templateId: EMAIL_TEMPLATE_IDS.COMMON_CREATED_USER_EN,
          templateName: "COMMON_CREATED_USER_EN",
          dynamicTemplateData: {
            userName: getNameString(userData),
            commonName: commonData.name,
            commonLink: Utils.getCommonLink(commonData.id),
            fromEmail: env.mail.sender,
          }
        },
        {
          dest: env.mail.adminMail,
          templateId: EMAIL_TEMPLATE_IDS.COMMON_CREATED_ADMIN_EN,
          templateName: "COMMON_CREATED_ADMIN_EN",
          dynamicTemplateData: {
            userId: userData.uid,
            commonLink: Utils.getCommonLink(commonData.id),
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
    data: async (proposalId: string): Promise<Record<string, any>> => {
      const proposalData = (await proposalsDb.get(proposalId)) as MemberAdmittance;
      return {
        commonData: (await commonsDb.get(proposalData.data.args.commonId)),
        userData: (await getUserById(proposalData.data.args.proposerId)).data(),
        proposalData
      };
    },
    notification: async ({ commonData, proposalData }: {
      commonData: Common,
      proposalData: MemberAdmittance
    }): Promise<Record<string, any>> => {
      return {
        title: `New members want to join ${commonData.name}`,
        body: 'Your Common has new pending members, view their requests and vote',
        image: commonData.image || '',
        path: `ProposalScreen/${commonData.id}/${proposalData.id}`
      }
    },
    email: ({ commonData, userData }: {
      commonData: Common,
      userData: IUser,
    }): IDynamicTemplateArgs => {
      return {
        dest: userData.email,
        templateId: EMAIL_TEMPLATE_IDS.REQUEST_TO_JOIN_SUBMITTED_USER_EN,
        templateName: "REQUEST_TO_JOIN_SUBMITTED_USER_EN",
        dynamicTemplateData: {
          userName: getNameString(userData),
          link: Utils.getCommonLink(commonData.id),
          commonName: commonData.name,
          fromEmail: env.mail.sender,
        }
      };
    }
  },
  [EVENT_TYPES.FUNDING_REQUEST_CREATED]: {
    data: async (objectId: string): Promise<Record<string, any>> => {
      const proposalData = (await proposalsDb.get(objectId)) as FundsAllocation;
      return {
        proposalData,
        commonData: (await commonsDb.get(proposalData.data.args.commonId)),
        userData: (await getUserById(proposalData.data.args.proposerId)).data()
      };
    },
    notification: async ({ proposalData, commonData, userData }: {
      proposalData: FundsAllocation;
      commonData: Common;
      userData: IUser;
    }): Promise<Record<string, any>> => {
      return {
        title: 'A new funding proposal in your Common!',
        body: `Your fellow member ${getNameString(userData)} is asking for ${CurrencySymbols.SHEKEL}${proposalData.data.args.amount / 100} for their proposal in "${commonData.name}". See the proposal and vote.`,
        image: commonData.image || '',
        path: `ProposalScreen/${commonData.id}/${proposalData.id}`
      };
    }

  },
  [EVENT_TYPES.COMMON_WHITELISTED]: {
    data: async (commonId: string): Promise<Record<string, any>> => {
      const commonData = (await commonsDb.get(commonId));
      return {
        commonData,
        userData: (await getUserById(commonData.founderId)).data()
      };
    },
    notification: async ({ commonData }: {
      commonData: Common;
    }): Promise<Record<string, any>> => {
      return {
        title: 'A new Common was just featured!',
        body: `A new Common was just featured: "${commonData.name}". You might want to check it out.`,
        image: commonData.image || '',
        path: `CommonProfile/${commonData.id}`
      };
    },
    email: ({ commonData, userData }: {
      commonData: Common;
      userData: IUser;
    }): IDynamicTemplateArgs => {
      return {
        dest: userData.email,
        templateId: EMAIL_TEMPLATE_IDS.COMMON_FEATURED_USER_EN,
        templateName: "COMMON_FEATURED_USER_EN",
        dynamicTemplateData: {
          commonName: commonData.name,
          commonLink: Utils.getCommonLink(commonData.id),
          userName: getNameString(userData),
          fromEmail: env.mail.sender,
        }
      };
    }
  },
  [EVENT_TYPES.DISCUSSION_MESSAGE_REPORTED]: {
    data: async (messageId: string): Promise<Record<string, any>> => {
      const discussionMessage = (await getDiscussionMessageById(messageId)).data();
      const commonId = discussionMessage.commonId
        || (await proposalsDb.get(discussionMessage.discussionId))?.data.args.commonId;

      const path = discussionMessage.commonId
        ? `Discussions/${commonId}/${discussionMessage.discussionId}`
        : `ProposalScreen/${commonId}/${discussionMessage.discussionId}/1`; // 1 is tabIndex of chats in ProposalScreen

      return {
        reporter: (await getUserById(discussionMessage?.moderation?.reporter)).data(),
        commonData: (await commonsDb.get(commonId)),
        path
      };
    },
    notification: async ({ reporter, commonData, path }): Promise<Record<string, string>> => notifyModerators(reporter, commonData, path, 'comment'),
    email: ({ commonData, reporter }: {
      commonData: Common;
      reporter: IUser;
    }): IDynamicTemplateArgs => {
      return {
        dest: env.mail.adminMail,
        templateId: EMAIL_TEMPLATE_IDS.CONTENT_REPORTED_ADMIN_EN,
        templateName: "CONTENT_REPORTED_ADMIN_EN [Discussion message]",
        dynamicTemplateData: {
          commonName: commonData.name,
          commonId: commonData.id,
          commonLink: Utils.getCommonLink(commonData.id),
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
      const proposalData = (await proposalsDb.get(proposalId));
      const commonData = (await commonsDb.get(proposalData.data.args.commonId));
      const type = proposalData.type.toString().replace(/_/g, ' ').toLowerCase()
      return {
        reporter: (await getUserById(proposalData?.moderation?.reporter)).data(),
        commonData,
        path: `ProposalScreen/${commonData.id}/${proposalData.id}`,
        type,
      };
    },
    notification: async ({ reporter, commonData, path, type }): Promise<Record<string, string>> => notifyModerators(reporter, commonData, path, type),
    email: ({ commonData, reporter }: {
      commonData: Common;
      reporter: IUser;
    }): IDynamicTemplateArgs => {
      return {
        dest: env.mail.adminMail,
        templateId: EMAIL_TEMPLATE_IDS.CONTENT_REPORTED_ADMIN_EN,
        templateName: "CONTENT_REPORTED_ADMIN_EN [Proposal]",
        dynamicTemplateData: {
          commonName: commonData.name,
          commonId: commonData.id,
          commonLink: Utils.getCommonLink(commonData.id),
          userName: getNameString(reporter),
          userId: reporter.uid,
          userEmail: reporter.email,
          contentType: 'proposal',
        }
      };
    }
  },
  [EVENT_TYPES.DISCUSSION_REPORTED]: {
    data: async (discussionId: string): Promise<Record<string, any>> => {
      const discussion = (await discussionDb.getDiscussion(discussionId));
      const commonId = discussion.commonId;

      const path = `Discussions/${commonId}/${discussionId}`;

      return {
        discussion,
        reporter: (await getUserById(discussion?.moderation?.reporter)).data(),
        commonData: (await commonsDb.get(commonId)),
        path
      };
    },
    notification: async ({ reporter, commonData, path }): Promise<Record<string, string>> => notifyModerators(reporter, commonData, path, 'post'),
    email: ({ commonData, reporter }: {
      commonData: Common;
      reporter: IUser;
    }): IDynamicTemplateArgs => {
      return {
        dest: env.mail.adminMail,
        templateId: EMAIL_TEMPLATE_IDS.CONTENT_REPORTED_ADMIN_EN,
        templateName: "CONTENT_REPORTED_ADMIN_EN [Discussion]",
        dynamicTemplateData: {
          commonName: commonData.name,
          commonId: commonData.id,
          commonLink: Utils.getCommonLink(commonData.id),
          userName: getNameString(reporter),
          userId: reporter.uid,
          userEmail: reporter.email,
          contentType: 'post',
        }
      };
    }
  },
  [EVENT_TYPES.FUNDING_REQUEST_ACCEPTED]: {
    data: async (objectId: string): Promise<Record<string, any>> => {
      const proposalData = (await proposalsDb.get(objectId)) as FundsAllocation;
      const cards = await cardDb.getMany({
        ownerId: proposalData.data.args.proposerId,

        sort: {
          orderByDesc: 'updatedAt',
          limit: 1
        }
      });
      const commonData = await commonsDb.get(proposalData.data.args.commonId);

      return {
        proposalData,
        commonData,
        proposalOwnerData: (await getUserById(proposalData.data.args.proposerId)).data(),
        cardMetadata: cards[0]?.metadata
      };
    },
    notification: async ({ proposalData, commonData }: {
      proposalData: FundsAllocation;
      commonData: Common;
    }): Promise<Record<string, any>> => {
      return {
        title: 'New mention',
        body: 'Your proposal was approved!',
        image: commonData.image || '',
        path: `Explore/${commonData.id}/${proposalData.id}`
      };
    },
    email: ({ proposalOwnerData, proposalData, commonData }: {
      proposalOwnerData: IUser;
      proposalData: FundsAllocation;
      commonData: Common;
      cardMetadata: ICardMetadata;
    }): IDynamicTemplateArgs[] => {
      const from = proposalData.data.args.amount === 0 ? env.mail.sender : env.mail.payoutEmail;
      return [
        ...(proposalData.data.args.amount ? [{
          dest: proposalOwnerData.email,
          from,
          bcc: [env.mail.payoutEmail],
          templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_ACCEPTED_USER_EN,
          templateName: "FUNDING_REQUEST_ACCEPTED_USER_EN",
          dynamicTemplateData: {
            testFlag: testFlag(),
            proposerName: getNameString(proposalOwnerData),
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
            commonLink: Utils.getCommonLink(commonData.id),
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
      const proposal = await proposalsDb.get(objectId);
      const common = await commonsDb.get(proposal.data.args.commonId);
      const user = (await getUserById(proposal.data.args.proposerId)).data();

      return {
        user,
        common,
        proposal
      };
    },
    email: ({ user, proposal, common }: {
      user: IUser;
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
    data: async (proposalId: string): Promise<Record<string, any>> => {
      const proposalData = (await proposalsDb.get(proposalId)) as MemberAdmittance;
      return {
        commonData: (await commonsDb.get(proposalData.data.args.commonId)),
        userData: (await getUserById(proposalData.data.args.proposerId)).data()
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
      userData: IUser;
    }): IDynamicTemplateArgs => {
      return {
        dest: userData.email,
        templateId: EMAIL_TEMPLATE_IDS.COMMON_MEMBER_ADDED_USER_EN,
        templateName: "COMMON_MEMBER_ADDED_USER_EN",
        dynamicTemplateData: {
          userName: getNameString(userData),
          commonLink: Utils.getCommonLink(commonData.id),
          commonName: commonData.name,
          fromEmail: env.mail.sender,
        }
      };
    }
  },
  [EVENT_TYPES.REQUEST_TO_JOIN_REJECTED]: {
    data: async (objectId: string): Promise<Record<string, any>> => {
      const proposalData = (await proposalsDb.get(objectId));
      return {
        commonData: (await commonsDb.get(proposalData.data.args.commonId))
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
    data: async (messageId: string): Promise<Record<string, any>> => {
      const discussionMessage = (await getDiscussionMessageById(messageId)).data();
      const commonId = discussionMessage.commonId
        || (await proposalsDb.get(discussionMessage.discussionId))?.data.args.commonId;

      const path = discussionMessage.commonId
        ? `Discussions/${commonId}/${discussionMessage.discussionId}`
        : `ProposalScreen/${commonId}/${discussionMessage.discussionId}/1`; // 1 is tabIndex of chats in ProposalScreen

      return {
        sender: (await getUserById(discussionMessage.ownerId)).data(),
        commonData: (await commonsDb.get(commonId)),
        path
      };
    },
    notification: async ({ sender, commonData, path }: {
      sender: IUser;
      commonData: Common;
      path: string;
    }): Promise<Record<string, string>> => (
      {
        title: `New comment!`,
        body: `The member ${getNameString(sender)} commented in "${commonData.name}"`,
        image: commonData.image || '',
        path
      }
    )
  },
  [EVENT_TYPES.DISCUSSION_CREATED]: {
    data: async (discussionId: string): Promise<Record<string, any>> => {
      const discussion = (await discussionDb.getDiscussion(discussionId));
      const commonId = discussion.commonId;
      const path = `Discussions/${commonId}/${discussionId}`;
      return {
        discussion,
        creator: (await getUserById(discussion.ownerId)).data(),
        commonData: (await commonsDb.get(commonId)),
        path
      };
    },
    notification: async ({ discussion, creator, commonData, path }: {
      discussion: IDiscussion;
      creator: IUser;
      commonData: Common;
      path: string;
    }): Promise<Record<string, string>> => (
      {
        title: `New post in ${commonData.name}`,
        body: `By ${getNameString(creator)}: "${discussion.title}"`,
        image: commonData.image || '',
        path
      }
    )
  },
  [EVENT_TYPES.PAYMENT_FAILED]: {
    data: async (proposalId: string): Promise<Record<string, any>> => {
      const proposalData = (await proposalsDb.get(proposalId)) as FundsAllocation;
      return {
        commonData: (await commonsDb.get(proposalData.data.args.commonId)),
        userData: (await getUserById(proposalData.data.args.proposerId)).data()
      };
    },
    email: ({ commonData, userData }: {
      commonData: Common;
      userData: IUser;
    }): IDynamicTemplateArgs => {
      return {
        dest: userData.email,
        templateId: EMAIL_TEMPLATE_IDS.JOINED_COMMON_BUT_PAYMENT_FAILED_USER_EN,
        templateName: "JOINED_COMMON_BUT_PAYMENT_FAILED_USER_EN",
        dynamicTemplateData: {
          userName: getNameString(userData),
          commonLink: Utils.getCommonLink(commonData.id),
          commonName: commonData.name,
          fromEmail: env.mail.payoutEmail,
        }
      };
    }
  },
  [EVENT_TYPES.SUBSCRIPTION_CANCELED_BY_PAYMENT_FAILURE]: {
    data: async (subscriptionId: string): Promise<Record<string, any>> => {
      const subscription = await subscriptionDb.get(subscriptionId);
      const user = await userDb.get(subscription.userId);
      return {
        subscription,
        user
      };
    },
    email: ({ subscription, user }: {
      subscription: ISubscription;
      user: IUser;
    }): IDynamicTemplateArgs => ({
      dest: user.email,
      templateId: EMAIL_TEMPLATE_IDS.SUBSCRIPTION_CHARGE_FAILED_USER_EN,
      templateName: "SUBSCRIPTION_CHARGE_FAILED_USER_EN",
      dynamicTemplateData: {
        firstName: user.firstName,
        commonName: subscription.metadata.common.name,
        commonLink: Utils.getCommonLink(subscription.metadata.common.id),
        fromEmail: env.mail.payoutEmail,
      }
    })
  },
  [EVENT_TYPES.SUBSCRIPTION_CANCELED_BY_USER]: {
    data: async (subscriptionId: string): Promise<Record<string, any>> => {
      const subscription = await subscriptionDb.get(subscriptionId);
      const user = await userDb.get(subscription.userId);
      return {
        subscription,
        user
      };
    },
    email: ({ subscription, user }: {
      subscription: ISubscription;
      user: IUser;
    }): IDynamicTemplateArgs => ({
      dest: user.email,
      templateId: EMAIL_TEMPLATE_IDS.SUBSCRIPTION_CANCELED_USER_EN,
      templateName: 'SUBSCRIPTION_CANCELED_USER_EN',
      dynamicTemplateData: {
        firstName: user.firstName,
        dueDate: moment(subscription.dueDate.toDate()).format('MMMM D, YYYY'),
        commonName: subscription.metadata.common.name,
        commonLink: Utils.getCommonLink(subscription.metadata.common.id),
        fromEmail: env.mail.payoutEmail,
      }
    })
  },
  [EVENT_TYPES.SUBSCRIPTION_PAYMENT_CONFIRMED]: {
    data: async (paymentId: string): Promise<Record<string, any>> => {
      const payment = await paymentDb.get(paymentId);
      const card = await cardDb.get(payment.source.id);
      const subscription = await subscriptionDb.get(payment.subscriptionId);
      const user = await userDb.get(subscription.userId);
      const commonData = subscription.metadata.common;

      return {
        subscription,
        user,
        card,
        commonData
      };
    },
    email: ({ subscription, user, card }: {
      subscription: ISubscription;
      user: IUser;
      card: ICard;
    }): IDynamicTemplateArgs => ({
      dest: user.email,
      templateId: EMAIL_TEMPLATE_IDS.SUBSCRIPTION_CHARGE_SUCCESS_USER_EN,
      templateName: "SUBSCRIPTION_CHARGE_SUCCESS_USER_EN",
      dynamicTemplateData: {
        firstName: user.firstName,
        commonName: subscription.metadata.common.name,
        commonLink: Utils.getCommonLink(subscription.metadata.common.id),
        chargeDate: moment(new Date()).format('MMMM D, YYYY'),
        lastDigits: card.metadata.digits,
        chargeAmount: (subscription.amount / 100).toLocaleString(LocaleString.il, { style: 'currency', currency: CURRENCIES.ILS }),
        fromEmail: env.mail.payoutEmail,
      }
    })
  },
  [EVENT_TYPES.FUNDING_REQUEST_INVOICES_NOT_UPLOADED]: {
    data: async (objectId: string): Promise<Record<string, any>> => {

      const { data: { tracker: { invoicesNotUploadedNotificationsCounter }, args: { proposerId } } } = await proposalsDb.get(objectId) as FundsAllocation;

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

        await createEvent({
          objectId,
          userId: proposerId,
          type: EVENT_TYPES.FUNDING_REQUEST_REJECTED,
        });

        return null;
      }

      return {
        proposalData: proposal,
        proposerData: (await getUserById(proposerId)).data(),
      };
    },
    notification: async ({ proposalData }: {
      proposalData: FundsAllocation;
    }): Promise<Record<string, any>> => {
      return {
        title: 'You haven\'t uploaded the invoices!',
        body: `Your funding proposal (${proposalData.data.args.description}) was approved but you still didn't upload any invoices to make the transfer.`,
        image: '',
        path: `${env.endpoints.appDomain}/invoices/submission/${proposalData.id}`,
      };
    },
    email: (
      eventNotifyData:
        {
          proposerData: IUser;
          proposalData: FundsAllocation;
        }
        | null
    ): IDynamicTemplateArgs => {
      if (!eventNotifyData) return null;

      const { proposerData, proposalData } = eventNotifyData;

      return {
        dest: proposerData.email,
        from: env.mail.payoutEmail,
        bcc: [env.mail.adminMail],
        templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_INVOICES_NOT_UPLOADED_REMINDER_USER_ADMIN_EN,
        templateName: "FUNDING_REQUEST_INVOICES_NOT_UPLOADED_REMINDER_USER_ADMIN_EN",
        dynamicTemplateData: {
          proposerName: getNameString(proposerData),
          proposalName: proposalData.data.args.title,
          proposalId: proposalData.id,
          uploadInvoicesPageLink: `${env.endpoints.appDomain}/invoices/submission/${proposalData.id}`,
        },
        cbFunction: payoutEmailLogger
      }
    }
  },
  [EVENT_TYPES.FUNDING_REQUEST_TRANSFER_COMPLETED]: {
    data: async (objectId: string): Promise<Record<string, any>> => {
      const proposalData = await proposalsDb.get(objectId) as FundsAllocation;
      const commonData = await commonsDb.get(proposalData.data.args.commonId);

      return {
        proposalOwnerData: (await getUserById(proposalData.data.args.proposerId)).data(),
        commonOwnerData: (await getUserById(commonData.founderId)).data(),
        proposalData
      };
    },
    email: ({ proposalOwnerData, commonOwnerData, proposalData }: {
      proposalOwnerData: IUser;
      commonOwnerData: IUser;
      proposalData: FundsAllocation;
    }): IDynamicTemplateArgs[] => {

      return [
        {
          dest: proposalOwnerData.email,
          from: env.mail.payoutEmail,
          templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_TRANSFER_COMPLETED_USER_EN,
          templateName: "FUNDING_REQUEST_TRANSFER_COMPLETED_USER_EN",
          dynamicTemplateData: {
            userName: getNameString(proposalOwnerData),
            userId: proposalOwnerData.uid,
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
    data: async (objectId: string): Promise<Record<string, any>> => {
      const proposalData = (await proposalsDb.get(objectId)) as FundsAllocation;

      return {
        proposalData,
        commonData: (await commonsDb.get(proposalData.data.args.commonId)),
        proposerData: (await getUserById(proposalData.data.args.proposerId)).data(),
      };
    },
    notification: async ({ proposalData, commonData }: {
      proposalData: FundsAllocation;
      commonData: Common
    }): Promise<Record<string, any>> => {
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
    data: async (objectId: string): Promise<Record<string, any>> => {
      const proposalData = (await proposalsDb.get(objectId)) as FundsAllocation;

      return {
        proposalData,
        proposerData: (await getUserById(proposalData.data.args.proposerId)).data(),
      };
    },
    notification: async ({ proposalData }: {
      proposalData: FundsAllocation;
    }): Promise<Record<string, any>> => {
      return {
        title: 'Invoices were rejected.',
        body: `Proposal: ${proposalData.data.args.title}, please reupload.`,
        image: '',
        path: `${env.endpoints.appDomain}/invoices/submission/${proposalData.id}`,
      };
    },
    email: ({ proposerData, proposalData }: {
      proposerData: IUser;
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
    data: async (userId: string): Promise<Record<string, any>> => {
      const user = await userDb.get(userId);
      return {
        user
      };
    },
    email: ({ user }: {
      user: IUser;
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
    data: async (userId: string): Promise<Record<string, any>> => {
      const user = await userDb.get(userId);
      return {
        user
      };
    },
    email: ({ user }: {
      user: IUser;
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

};

export default new class Notification implements INotification {
  send = async (
    tokens = [],
    title,
    body,
    image = '',
    path,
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
    const messageSent: admin.messaging.MessagingDevicesResponse = tokens.length > 0 && await messaging.sendToDevice(tokens, payload, options);

    logger.debug('Send Success', messageSent);
  }
};
