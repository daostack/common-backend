import admin from 'firebase-admin';
import moment from 'moment';
import FieldValue = admin.firestore.FieldValue;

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
import { ICommon } from '../shared/interfaces/commons/ICommon';
import { IProposal } from '../shared/interfaces/proposals/IProposal';
import { IDiscussion } from '../shared/interfaces/discussions/IDiscussion';
import { ICard } from '../shared/interfaces/payments/cards/ICard';
import { IFundingRequestProposal } from '../shared/interfaces/proposals/IFundingRequestProposal';
import { ISubscription } from '../shared/interfaces/subscriptions/ISubscription';
import { IUser } from '../shared/interfaces/IUser';
import { IEventObject } from '../shared/interfaces/events/IEventObject';
import { INotification } from '../shared/interfaces/INotification';
import { ICardMetadata } from '../shared/interfaces/payments/cards/ICardMetadata';
import { IDynamicTemplateArgs } from '../shared/interfaces/ISendTemplatedEmailData';
import { EVENT_TYPES } from '../shared/enums/EVENT_TYPES';
import { PROPOSAL_TYPES } from '../shared/enums/PROPOSAL_TYPES';
import { FUNDING_REQUEST_STATE } from '../shared/enums/FUNDING_REQUEST_STATE';
import { CURRENCIES, LocaleString, CurrencySymbols } from '../shared/enums/CURRENCIES';
import { NOTIFICATIONS_CONFIG } from '../shared/configs/NOTIFICATIONS_CONFIG';
import { createEvent } from '../util/db/eventDbService';
import { EMAIL_TEMPLATE_IDS } from '../shared/enums/EMAIL_TEMPLATES';
import { testFlag } from './helpers';
import { payoutEmailLogger } from '../payoutLogs/services'
import { createPayoutLog } from '../payoutLogs/business'
import { updateCommonReservedBalance } from '../commons/business';

const messaging = admin.messaging();

const getNameString = (userData): string =>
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
const notifyModerators = (reporter: IUser, commonData: ICommon, path: string, type: string): Record<string, string> => ({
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
        userData: (await getUserById(commonData.members[0].userId)).data()
      };
    },
    email: ({ commonData, userData }: {
      commonData: ICommon;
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
            tagline: commonData.metadata.byline,
            about: commonData.metadata.description,
            paymentType: commonData.metadata.contributionType,
            minContribution: (commonData.metadata.minFeeToJoin / 100)
              .toLocaleString(LocaleString.il, {
                style: 'currency',
                currency: CURRENCIES.ILS
              })
          }
        }
      ];
    }
  },
  [EVENT_TYPES.REQUEST_TO_JOIN_CREATED]: {
    data: async (proposalId: string): Promise<Record<string, any>> => {
      const proposalData = (await proposalsDb.get(proposalId));
      return {
        commonData: (await commonsDb.get(proposalData.commonId)),
        userData: (await getUserById(proposalData.proposerId)).data(),
        proposalData
      };
    },
    notification: async ({ commonData, proposalData }: {
      commonData: ICommon,
      proposalData: IProposal
    }): Promise<Record<string, any>> => {
      return {
        title: `New members want to join ${commonData.name}`,
        body: 'Your Common has new pending members, view their requests and vote',
        image: commonData.image || '',
        path: `ProposalScreen/${commonData.id}/${proposalData.id}`
      }
    },
    email: ({ commonData, userData }: {
      commonData: ICommon,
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
      const proposalData = (await proposalsDb.get(objectId));
      return {
        proposalData,
        commonData: (await commonsDb.get(proposalData.commonId)),
        userData: (await getUserById(proposalData.proposerId)).data()
      };
    },
    notification: async ({ proposalData, commonData, userData }: {
      proposalData: IFundingRequestProposal;
      commonData: ICommon;
      userData: IUser;
    }): Promise<Record<string, any>> => {
      return {
        title: 'A new funding proposal in your Common!',
        body: `Your fellow member ${getNameString(userData)} is asking for ${CurrencySymbols.SHEKEL}${proposalData.fundingRequest.amount / 100} for their proposal in "${commonData.name}". See the proposal and vote.`,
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
        userData: (await getUserById(commonData.metadata.founderId)).data()
      };
    },
    notification: async ({ commonData }: {
      commonData: ICommon;
    }): Promise<Record<string, any>> => {
      return {
        title: 'A new Common was just featured!',
        body: `A new Common was just featured: "${commonData.name}". You might want to check it out.`,
        image: commonData.image || '',
        path: `CommonProfile/${commonData.id}`
      };
    },
    email: ({ commonData, userData }: {
      commonData: ICommon;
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
        || (await proposalsDb.get(discussionMessage.discussionId))?.commonId;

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
      commonData: ICommon;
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
    data: async (proposalId: string): Promise<Record<string, any>> => {
      const proposalData = (await proposalsDb.get(proposalId));
      const commonData = (await commonsDb.get(proposalData.commonId));
      const type = proposalData.type === PROPOSAL_TYPES.JOIN_REQUEST ? 'membership request' : 'proposal';
      return {
        reporter: (await getUserById(proposalData?.moderation?.reporter)).data(),
        commonData,
        path: `ProposalScreen/${commonData.id}/${proposalData.id}`,
        type,
      };
    },
    notification: async ({ reporter, commonData, path, type }): Promise<Record<string, string>> => notifyModerators(reporter, commonData, path, type),
    email: ({ commonData, reporter }: {
      commonData: ICommon;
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
      commonData: ICommon;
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
      const proposalData = (await proposalsDb.get(objectId));
      const cards = await cardDb.getMany({
        ownerId: proposalData.proposerId,

        sort: {
          orderByDesc: 'updatedAt',
          limit: 1
        }
      });
      const commonData = await commonsDb.get(proposalData.commonId);

      return {
        proposalData,
        commonData,
        proposalOwnerData: (await getUserById(proposalData.proposerId)).data(),
        cardMetadata: cards[0]?.metadata
      };
    },
    notification: async ({ proposalData, commonData }: { //FIXME: actualize the notification with a corresponding business requirements (change 'approved by' etc.)
      proposalData: IFundingRequestProposal;
      commonData: ICommon;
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
      proposalData: IFundingRequestProposal;
      commonData: ICommon;
      cardMetadata: ICardMetadata;
    }): IDynamicTemplateArgs[] => {
      const from = proposalData.fundingRequest.amount === 0 ? env.mail.sender : env.mail.payoutEmail;
      return [
        ...(proposalData.fundingRequest.amount ? [{
          dest: proposalOwnerData.email,
          from,
          bcc: [env.mail.payoutEmail],
          templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_ACCEPTED_USER_EN,
          templateName: "FUNDING_REQUEST_ACCEPTED_USER_EN",
          dynamicTemplateData: {
            testFlag: testFlag(),
            proposerName: getNameString(proposalOwnerData),
            proposal: (proposalData as any).description.title,
            proposalId: proposalData.id,
            fundingAmount: (proposalData.fundingRequest.amount / 100).toLocaleString(LocaleString.il, {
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
            proposal: (proposalData as any).description.title,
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
            fundingAmount: (proposalData.fundingRequest.amount / 100).toLocaleString(LocaleString.il, {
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
      const common = await commonsDb.get(proposal.commonId);
      const user = (await getUserById(proposal.proposerId)).data();

      return {
        user,
        common,
        proposal
      };
    },
    email: ({ user, proposal, common }: {
      user: IUser;
      proposal: IFundingRequestProposal;
      common: ICommon;
    }): IDynamicTemplateArgs => ({
      dest: user.email,
      templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_ACCEPTED_INSUFFICIENT_FUNDS_USER_EN,
      templateName: "FUNDING_REQUEST_ACCEPTED_INSUFFICIENT_FUNDS_USER_EN",
      dynamicTemplateData: {
        testFlag: testFlag(),
        firstName: user.firstName,
        commonName: common.name,
        proposalName: (proposal as any).description.title,
        amountRequested: (proposal.fundingRequest.amount / 100)
          .toLocaleString(LocaleString.il, { style: 'currency', currency: CURRENCIES.ILS }),
        commonBalance: (common.balance / 100)
          .toLocaleString(LocaleString.il, { style: 'currency', currency: CURRENCIES.ILS }),
        fromEmail: env.mail.sender,
      }
    })
  },
  [EVENT_TYPES.COMMON_MEMBER_ADDED]: {
    data: async (proposalId: string): Promise<Record<string, any>> => {
      const proposalData = (await proposalsDb.get(proposalId));
      return {
        commonData: (await commonsDb.get(proposalData.commonId)),
        userData: (await getUserById(proposalData.proposerId)).data()
      };
    },
    notification: async ({ commonData }: {
      commonData: ICommon;
    }): Promise<Record<string, string>> => {
      return {
        title: 'Congrats!',
        body: `Your request to join "${commonData.name}" was accepted, you are now a member!`,
        image: commonData.image || '',
        path: `CommonProfile/${commonData.id}`
      }
    },
    email: ({ commonData, userData }: {
      commonData: ICommon;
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
        commonData: (await commonsDb.get(proposalData.commonId))
      };
    },
    notification: async ({ commonData }: {
      commonData: ICommon;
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
        || (await proposalsDb.get(discussionMessage.discussionId))?.commonId;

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
      commonData: ICommon;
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
      commonData: ICommon;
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
      const proposalData = (await proposalsDb.get(proposalId));
      return {
        commonData: (await commonsDb.get(proposalData.commonId)),
        userData: (await getUserById(proposalData.proposerId)).data()
      };
    },
    email: ({ commonData, userData }: {
      commonData: ICommon;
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

      let proposal = await proposalsDb.update({
        id: objectId,
        invoicesNotUploadedNotificationsCounter: (FieldValue.increment(1) as any),
      });

      createPayoutLog({ proposalId: objectId, description: 'Weekly cron: still no invoice uploaded', data: { proposal } })

      const fundProposal = await proposalsDb.getFunding(objectId);

      if (fundProposal.invoicesNotUploadedNotificationsCounter > NOTIFICATIONS_CONFIG.MAX_INVOICES_NOT_UPLOADED_NOTIFICATIONS_COUNT) {
        createPayoutLog({ proposalId: objectId, description: 'Weekly cron: time to upload the invoices has expired', data: { fundProposal } })
        await proposalsDb.update({
          id: objectId,
          state: FUNDING_REQUEST_STATE.EXPIRED_INVOICES_NOT_UPLOADED,
        });

        await updateCommonReservedBalance(fundProposal.commonId, fundProposal.fundingRequest.amount, 0);

        await createEvent({
          objectId,
          userId: fundProposal.proposerId,
          type: EVENT_TYPES.FUNDING_REQUEST_REJECTED,
        });

        return null;
      }

      return {
        proposalData: fundProposal,
        proposerData: (await getUserById(fundProposal.proposerId)).data(),
      };
    },
    notification: async ({ proposalData }: {
      proposalData: IFundingRequestProposal;
    }): Promise<Record<string, any>> => {
      return {
        title: 'You haven\'t uploaded the invoices!',
        body: `Your funding proposal (${proposalData.description.title}) was approved but you still didn't upload any invoices to make the transfer.`,
        image: '',
        path: `${env.endpoints.appDomain}/invoices/submission/${proposalData.id}`,
      };
    },
    email: (
      eventNotifyData:
        {
          proposerData: IUser;
          proposalData: IFundingRequestProposal;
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
          proposalName: (proposalData as any).description?.title,
          proposalId: proposalData.id,
          uploadInvoicesPageLink: `${env.endpoints.appDomain}/invoices/submission/${proposalData.id}`,
        },
        cbFunction: payoutEmailLogger
      }
    }
  },
  [EVENT_TYPES.FUNDING_REQUEST_TRANSFER_COMPLETED]: {
    data: async (objectId: string): Promise<Record<string, any>> => {
      const proposalData = await proposalsDb.getFunding(objectId);
      const commonData = await commonsDb.get(proposalData.commonId);

      return {
        proposalOwnerData: (await getUserById(proposalData.proposerId)).data(),
        commonOwnerData: (await getUserById(commonData.metadata.founderId)).data(),
        proposalData
      };
    },
    email: ({ proposalOwnerData, commonOwnerData, proposalData }: {
      proposalOwnerData: IUser;
      commonOwnerData: IUser;
      proposalData: IFundingRequestProposal;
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
            proposalName: (proposalData as any).description?.title,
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
            proposalName: (proposalData as any).description?.title,
            proposalId: proposalData.id,
            commonId: proposalData.commonId
          },
        },
        {
          dest: env.mail.adminMail,
          templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_TRANSFER_COMPLETED_ADMIN_EN,
          templateName: "FUNDING_REQUEST_TRANSFER_COMPLETED_ADMIN_EN",
          dynamicTemplateData: {
            proposalName: (proposalData as any).description?.title,
            proposalId: proposalData.id,
            proposerId: proposalData.proposerId,
            commonId: proposalData.commonId
          }
        }
      ];
    }
  },
  [EVENT_TYPES.FUNDING_REQUEST_REJECTED]: {
    data: async (objectId: string): Promise<Record<string, any>> => {
      const proposalData = (await proposalsDb.get(objectId));

      return {
        proposalData,
        commonData: (await commonsDb.get(proposalData.commonId)),
        proposerData: (await getUserById(proposalData.proposerId)).data(),
      };
    },
    notification: async ({ proposalData, commonData }: {
      proposalData: IFundingRequestProposal;
      commonData: ICommon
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
      const proposalData = (await proposalsDb.get(objectId));

      return {
        proposalData,
        proposerData: (await getUserById(proposalData.proposerId)).data(),
      };
    },
    notification: async ({ proposalData }: {
      proposalData: IFundingRequestProposal;
    }): Promise<Record<string, any>> => {
      return {
        title: 'Invoices were rejected.',
        body: `Proposal: ${(proposalData as any).description.title}, please reupload.`,
        image: '',
        path: `${env.endpoints.appDomain}/invoices/submission/${proposalData.id}`,
      };
    },
    email: ({ proposerData, proposalData }: {
      proposerData: IUser;
      proposalData: IFundingRequestProposal;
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
            rejectionReason: proposalData.payoutDocsRejectionReason,
            proposalName: (proposalData as any).description.title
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
            rejectionReason: proposalData.payoutDocsRejectionReason,
            proposalName: (proposalData as any).description.title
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
