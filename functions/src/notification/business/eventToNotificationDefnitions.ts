import {
  Common,
  Discussion,
  DiscussionMessage,
  Proposal,
  NotificationDefinition,
  MemberAdmittance,
  FundsAllocation,
  User,
  DiscussionMessageOwnerType,
  CommonMember,
} from "../../shared/interfaces";
import { proposalsDb } from "../../proposals/db/proposals";
import { commonsDb } from "../../commons/db/common";
import { paymentDb } from "../../payments/db/payments";
import { discussionDb, discussionMessageDb } from "../../discussion/db";
import { NOTIFICATIONS_CONFIG, env } from "../../shared/configs";
import { getCommonNotificationModerators } from "../../commons/business";
import {
  EVENT_TYPES,
  ACTIONS,
  CurrencySymbols,
  PAYMENT_STATUSES,
  FUNDING_ALLOCATION_STATUS,
} from "../../shared/enums";
import { CommonMembersSubcollection } from "../../commons/db/commonMembers/CommonMembersSubcollection";
import { userDb } from "../../users/db";
import { excludeOwner } from "./excludeOwner";
import { limitRecipients } from "./limitRecipients";
import { getCommonMembersByCircles } from "../../commons/business/getCommonMembersByCircles";
import { commonFeedDb } from "../../commons/db/commonFeed";
import { getUserFullName } from "../../reports/utils/getUserFullName";
import { richTextToPlainText } from "../../discussion/business/discussionMessage/utils/textExtractor";
import { isArray, isNil } from "lodash";
import { CommonMembersSubcollectionDb } from "../../commons/db/commonMembers";
import { getHighestCircle } from "../../governance/business/getHighestCircle";
import { governanceDb } from "../../governance/db";
import { CommonError } from "../../util";
import { notifyModerators } from "./notifyModerators";
import { removeReserveAddBalance } from "../../commons/business/balance/removeReserveAddBalance";
import { getUserEmails } from "../utils/getUserEmails";

export const eventToNotificationDefnitions: Partial<
  Record<EVENT_TYPES, NotificationDefinition>
> = {
  [EVENT_TYPES.FUNDING_REQUEST_CREATED]: {
    data: async (objectId: string) => {
      const proposalData = (await proposalsDb.get(
        objectId,
        true
      )) as FundsAllocation;

      const votersCirclesIds = new Set<string>();

      Object.values(proposalData.global.weights).map((weight) =>
        Object.values(weight.circles.map).forEach((circleId) => {
          votersCirclesIds.add(circleId);
        })
      );

      const commonMembersInAtLeastOneCircle = await getCommonMembersByCircles(
        [...votersCirclesIds],
        proposalData.data.args.commonId
      );

      const commonData = await commonsDb.get(
        proposalData.data.args.commonId,
        true
      );

      const parentCommonName = commonData?.directParent?.commonId
        ? (await commonsDb.get(commonData?.directParent?.commonId, true)).name
        : "";

      const feedItem = await commonFeedDb.get(
        proposalData.id,
        commonData.id,
        false
      );

      return {
        proposalData,
        commonData,
        parentCommonName,
        proposer: await userDb.get(proposalData.data.args.proposerId, true),
        commonMembersInAtLeastOneCircle,
        feedItem,
      };
    },

    notification: async ({
      proposalData,
      commonData,
      proposer,
    }: {
      proposalData: FundsAllocation;
      commonData: Common;
      proposer: User;
    }) => {
      return {
        title: "A new funding proposal in your Common!",
        body: `Your fellow member ${getUserFullName(proposer)} is asking for ${
          CurrencySymbols.SHEKEL
        }${proposalData.data.args.amount.amount / 100} for their proposal in "${
          commonData.name
        }". See the proposal and vote.`,
        image: commonData.image || "",
        path: `ProposalScreen/${commonData.id}/${proposalData.id}`,
      };
    },
    userFilter: async (proposal: FundsAllocation) => {
      const common = await commonsDb.get(proposal.data.args.commonId, true);
      const userFilter = (
        await CommonMembersSubcollection(common.id).get()
      ).docs.map((member) => member.id);
      return excludeOwner(userFilter, proposal.data.args.proposerId);
    },
  },
  [EVENT_TYPES.REQUEST_TO_JOIN_CREATED]: {
    data: async (proposalId: string) => {
      const proposalData = (await proposalsDb.get(
        proposalId,
        true
      )) as MemberAdmittance;
      const userData = await userDb.get(
        proposalData.data.args.proposerId,
        true
      );

      const feedItem = await commonFeedDb.get(
        proposalData.id,
        proposalData.data.args.commonId,
        false
      );

      return {
        commonData: await commonsDb.get(proposalData.data.args.commonId, true),
        userData,
        proposalData,
        feedItem,
      };
    },
    notification: async ({
      commonData,
      proposalData,
    }: {
      commonData: Common;
      proposalData: MemberAdmittance;
    }) => {
      return {
        title: `New members want to join ${commonData.name}`,
        body: "Your Common has new pending members, view their requests and vote",
        image: commonData.image || "",
        path: `ProposalScreen/${commonData.id}/${proposalData.id}`,
      };
    },
    userFilter: async (proposal: MemberAdmittance) => {
      const votersCirclesIds = new Set<string>();

      Object.values(proposal.global.weights).map((weight) =>
        Object.values(weight.circles.map).forEach((circleId) => {
          votersCirclesIds.add(circleId);
        })
      );

      const commonMembersInAtLeastOneCircle = (
        await CommonMembersSubcollection(proposal.data.args.commonId)
          .where("circleIds", "array-contains-any", [...votersCirclesIds])
          .get()
      ).docs.map((doc) => doc.data().userId);

      return commonMembersInAtLeastOneCircle;
    },
  },
  [EVENT_TYPES.MESSAGE_CREATED]: {
    data: async (messageId: string) => {
      const discussionMessage = await discussionMessageDb.getDiscussionMessage(
        messageId,
        true
      );
      const discussion = await discussionDb.getDiscussion(
        discussionMessage.discussionId,
        true
      );
      const proposal = await proposalsDb.get(
        discussionMessage.discussionId,
        false
      );
      const commonId =
        discussionMessage.commonId || proposal?.data.args.commonId;

      if (isNil(commonId)) throw new Error("commonId not found");

      const common = await commonsDb.get(commonId, true);
      const parentCommonName = common?.directParent?.commonId
        ? (await commonsDb.get(common?.directParent?.commonId, true)).name
        : "";

      const path = discussionMessage.commonId
        ? `Discussions/${commonId}/${discussionMessage.discussionId}`
        : `ProposalScreen/${commonId}/${discussionMessage.discussionId}/1`; // 1 is tabIndex of chats in ProposalScreen

      let reciever = undefined;

      const feedItem = await commonFeedDb.get(
        proposal?.id || discussion.id,
        commonId,
        false
      );

      try {
        if (discussionMessage.parentId) {
          const parentMessage = await discussionMessageDb.getDiscussionMessage(
            discussionMessage.parentId,
            true
          );
          if (parentMessage.ownerType === DiscussionMessageOwnerType.User) {
            reciever = await userDb.get(parentMessage.ownerId, true);
          }
        }
      } catch (e) {
        logger.error("reciever not found", { discussionMessage });
      }

      let discussionMessageText: string = discussionMessage.text ?? "";

      try {
        const parsedMessage = JSON.parse(discussionMessage.text);

        if (isArray(parsedMessage)) {
          discussionMessageText = richTextToPlainText(parsedMessage);
        }
      } catch (e) {
        logger.notice("failed to parse discussionMessage.text, using default", {
          discussionMessage,
        });
      }

      return {
        ...(discussionMessage.ownerType === DiscussionMessageOwnerType.User
          ? {
              sender: await userDb.get(discussionMessage.ownerId, true),
              senderType: DiscussionMessageOwnerType.User,
            }
          : {
              senderType: DiscussionMessageOwnerType.System,
            }),
        discussionOwner: await userDb.get(discussion.ownerId, true),
        reciever,
        discussionMessage,
        commonData: await commonsDb.get(commonId, true),
        path,
        discussion,
        parentCommonName,
        feedItem,
        discussionMessageText,
      };
    },
    notification: async ({
      sender,
      commonData,
      path,
    }: {
      sender?: User;
      commonData: Common;
      path: string;
    }): Promise<Record<string, string>> => ({
      title: `New comment!`,
      body: sender
        ? `The member ${getUserFullName(sender)} commented in "${
            commonData.name
          }"`
        : `The system commented in "${commonData.name}"`,
      image: commonData.image || "",
      path,
    }),
    userFilter: async (discussionMessage: DiscussionMessage) => {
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
    data: async (discussionId: string) => {
      const discussion = await discussionDb.getDiscussion(discussionId, true);
      const commonId = discussion.commonId;
      const path = `Discussions/${commonId}/${discussionId}`;

      const commonMembersByVisibility: CommonMember[] = discussion
        .circleVisibility?.length
        ? await getCommonMembersByCircles(discussion.circleVisibility, commonId)
        : await CommonMembersSubcollectionDb.getMany({ commonId });

      const commonData = await commonsDb.get(commonId, true);

      const parentCommonName = commonData?.directParent?.commonId
        ? (await commonsDb.get(commonData?.directParent?.commonId, true)).name
        : "";

      const feedItem = await commonFeedDb.get(discussion.id, commonId, false);

      return {
        discussion,
        creator: await userDb.get(discussion.ownerId, true),
        commonData,
        parentCommonName,
        path,
        commonMembersByVisibility,
        feedItem,
      };
    },
    notification: async ({
      discussion,
      creator,
      commonData,
      path,
    }: {
      discussion: Discussion;
      creator: User;
      commonData: Common;
      path: string;
    }): Promise<Record<string, string>> => ({
      title: `New discussion in ${commonData.name}`,
      body: `By ${getUserFullName(creator)}: "${discussion.title}"`,
      image: commonData.image || "",
      path,
    }),
    userFilter: async (discussion: Discussion) => {
      const common = await commonsDb.get(discussion.commonId, true);
      const members = (
        await CommonMembersSubcollection(common.id).get()
      ).docs.map((member) => member.data().userId);
      return excludeOwner(members, discussion.ownerId);
    },
  },
  [EVENT_TYPES.COMMON_WHITELISTED]: {
    data: async (commonId: string) => {
      const commonData = await commonsDb.get(commonId, true);
      return {
        commonData,
        userData: await userDb.get(commonData.founderId, true),
      };
    },
    notification: async ({ commonData }: { commonData: Common }) => {
      return {
        title: "A new Common was just featured!",
        body: `A new Common was just featured: "${commonData.name}". You might want to check it out.`,
        image: commonData.image || "",
        path: `CommonProfile/${commonData.id}`,
      };
    },
    userFilter: async (common: Common) => {
      const allUsers = await userDb.getMany({});
      const usersId = allUsers.map((user: User) => user.uid);
      return excludeOwner(usersId, common.founderId);
    },
  },
  [EVENT_TYPES.FUNDING_REQUEST_REJECTED]: {
    data: async (objectId: string) => {
      const proposalData = (await proposalsDb.get(
        objectId,
        true
      )) as FundsAllocation;

      return {
        proposalData,
        commonData: await commonsDb.get(proposalData.data.args.commonId, true),
        proposerData: await userDb.get(proposalData.data.args.proposerId, true),
      };
    },
    notification: async ({
      proposalData,
      commonData,
    }: {
      proposalData: FundsAllocation;
      commonData: Common;
    }) => {
      return {
        title: "New mention",
        body: "Your proposal was rejected!",
        image: commonData.image || "",
        path: `Explore/${commonData.id}/${proposalData.id}`,
        type: EVENT_TYPES.FUNDING_REQUEST_REJECTED,
      };
    },
    userFilter: async (proposal: FundsAllocation) => {
      return [proposal.data.args.proposerId];
    },
  },
  [EVENT_TYPES.REQUEST_TO_JOIN_REJECTED]: {
    data: async (objectId: string) => {
      const proposalData = await proposalsDb.get(objectId, true);
      return {
        commonData: await commonsDb.get(proposalData.data.args.commonId, true),
      };
    },
    notification: async ({
      commonData,
    }: {
      commonData: Common;
    }): Promise<Record<string, string>> => {
      return {
        title: `Bad news, your request to join "${commonData.name}" was rejected.`,
        body: `Don't give up, there are plenty of other Commons you can join.`,
        image: commonData.image || "",
        path: `CommonProfile/${commonData.id}`,
      };
    },
    userFilter: async (proposal: MemberAdmittance) => {
      return [proposal.data.args.proposerId];
    },
  },
  [EVENT_TYPES.COMMON_MEMBER_ADDED]: {
    data: async (proposalId: string) => {
      const proposalData = (await proposalsDb.get(
        proposalId,
        true
      )) as MemberAdmittance;
      const common = await commonsDb.get(proposalData.data.args.commonId, true);
      const proposer = await userDb.get(
        proposalData.data.args.proposerId,
        true
      );

      let didPaymentFail = false;

      if (proposalData.data?.paymentId) {
        const payment = await paymentDb.get(proposalData.data.paymentId, false);
        if (payment && payment.status === PAYMENT_STATUSES.FAILED) {
          didPaymentFail = true;
        }
      }

      const governance = await governanceDb.get({ commonId: common.id }, true);
      const parentCommonName = common?.directParent?.commonId
        ? (await commonsDb.get(common?.directParent?.commonId, true)).name
        : "";

      const highestCircle = getHighestCircle(governance.circles);

      const highestCircleCommonMembers = (
        await CommonMembersSubcollection(common.id)
          .where("circleIds", "array-contains", highestCircle.id)
          .get()
      ).docs.map((doc) => doc.data());

      return {
        commonData: common,
        proposer,
        didPaymentFail,
        parentCommonName,
        highestCircleCommonMembers,
        proposalData,
      };
    },
    notification: async ({
      commonData,
    }: {
      commonData: Common;
    }): Promise<Record<string, string>> => {
      return {
        title: "Congrats!",
        body: `Your request to join "${commonData.name}" was accepted, you are now a member!`,
        image: commonData.image || "",
        path: `CommonProfile/${commonData.id}`,
      };
    },
    userFilter: async (proposal: MemberAdmittance) => {
      return [proposal.data.args.proposerId];
    },
  },
  [EVENT_TYPES.DISCUSSION_MESSAGE_REPORTED]: {
    data: async (messageId: string) => {
      const discussionMessage = await discussionMessageDb.getDiscussionMessage(
        messageId,
        true
      );
      const commonId =
        discussionMessage.commonId ||
        (await proposalsDb.get(discussionMessage.discussionId, true))?.data.args
          .commonId;

      const path = discussionMessage.commonId
        ? `Discussions/${commonId}/${discussionMessage.discussionId}`
        : `ProposalScreen/${commonId}/${discussionMessage.discussionId}/1`; // 1 is tabIndex of chats in ProposalScreen

      if (!discussionMessage?.moderation?.reporter)
        throw new CommonError(
          "EVENT_TYPES.DISCUSSION_MESSAGE_REPORTED - discussionMessage?.moderation?.reporter is not defined",
          { discussionMessage, commonId }
        );

      return {
        reporter: await userDb.get(
          discussionMessage?.moderation?.reporter,
          true
        ),
        commonData: await commonsDb.get(commonId, true),
        path,
      };
    },
    notification: async ({
      reporter,
      commonData,
      path,
    }: {
      reporter: User;
      commonData: Common;
      path: string;
    }): Promise<Record<string, string>> =>
      notifyModerators(reporter, commonData, path, "comment"),
    userFilter: async (discussionMessage: DiscussionMessage) => {
      return await getCommonNotificationModerators(
        discussionMessage.commonId,
        ACTIONS.RECEIVE_REPORT_MESSAGE_NOTIFICATION
      );
    },
  },
  [EVENT_TYPES.PROPOSAL_REPORTED]: {
    data: async (proposalId: string) => {
      const proposalData = await proposalsDb.get(proposalId, true);
      const commonData = await commonsDb.get(
        proposalData.data.args.commonId,
        true
      );
      const type = proposalData.type
        .toString()
        .replace(/_/g, " ")
        .toLowerCase();

      if (!proposalData?.moderation?.reporter)
        throw new CommonError(
          "EVENT_TYPES.PROPOSAL_REPORTED - proposalData?.moderation?.reporter is not defined",
          {
            proposalData,
            commonData,
          }
        );

      return {
        reporter: await userDb.get(proposalData?.moderation?.reporter, true),
        commonData,
        path: `ProposalScreen/${commonData.id}/${proposalData.id}`,
        type,
      };
    },
    notification: async ({
      reporter,
      commonData,
      path,
      type,
    }: {
      reporter: User;
      commonData: Common;
      path: string;
      type: string;
    }): Promise<Record<string, string>> =>
      notifyModerators(reporter, commonData, path, type),
    userFilter: async (proposal: Proposal) => {
      return await getCommonNotificationModerators(
        proposal.data.args.commonId,
        ACTIONS.RECEIVE_REPORT_PROPOSAL_NOTIFICATION
      );
    },
  },
  [EVENT_TYPES.DISCUSSION_REPORTED]: {
    data: async (discussionId: string) => {
      const discussion = await discussionDb.getDiscussion(discussionId, true);
      const commonId = discussion.commonId;

      const path = `Discussions/${commonId}/${discussionId}`;

      if (!discussion?.moderation?.reporter)
        throw new CommonError(
          "EVENT_TYPES.DISCUSSION_REPORTED - discussion?.moderation?.reporter is not defined",
          {
            discussion,
            commonId,
          }
        );

      return {
        discussion,
        reporter: await userDb.get(discussion?.moderation?.reporter, true),
        commonData: await commonsDb.get(commonId, true),
        path,
      };
    },
    notification: async ({
      reporter,
      commonData,
      path,
    }: {
      reporter: User;
      commonData: Common;
      path: string;
    }): Promise<Record<string, string>> =>
      notifyModerators(reporter, commonData, path, "post"),
    userFilter: async (discussion: Discussion) => {
      return await getCommonNotificationModerators(
        discussion.commonId,
        ACTIONS.RECEIVE_REPORT_DISCUSSION_NOTIFICATION
      );
    },
  },
  [EVENT_TYPES.FUNDING_REQUEST_INVOICES_NOT_UPLOADED]: {
    data: async (objectId: string) => {
      const {
        data: {
          tracker: { invoicesNotUploadedNotificationsCounter },
          args: { commonId },
        },
      } = (await proposalsDb.get(objectId, true)) as FundsAllocation;

      const proposal = (await proposalsDb.update(objectId, {
        data: {
          tracker: {
            invoicesNotUploadedNotificationsCounter:
              invoicesNotUploadedNotificationsCounter + 1,
          },
        },
      })) as FundsAllocation;

      logger.notice({
        proposalId: objectId,
        description: "Weekly cron: still no invoice uploaded",
        data: { proposal },
      });

      if (
        proposal.data.tracker.invoicesNotUploadedNotificationsCounter >
        NOTIFICATIONS_CONFIG.MAX_INVOICES_NOT_UPLOADED_NOTIFICATIONS_COUNT
      ) {
        logger.notice({
          proposalId: objectId,
          description: "Weekly cron: time to upload the invoices has expired",
          data: { proposal },
        });
        (await proposalsDb.update(objectId, {
          data: {
            tracker: {
              status: FUNDING_ALLOCATION_STATUS.EXPIRED_INVOICES_NOT_UPLOADED,
            },
          },
        })) as FundsAllocation;

        await removeReserveAddBalance({
          commonId: proposal.data.args.commonId,
          amount: proposal.data.args.amount,
        });

        return null;
      }

      const proposalOwnerData = await userDb.get(
        proposal.data.args.proposerId,
        true
      );

      const governance = await governanceDb.get({ commonId }, true);
      const proposalFundsRecipient = proposal.data.args.otherMemberId
        ? await userDb.get(proposal.data.args.otherMemberId, true)
        : proposalOwnerData;

      const highestCircle = getHighestCircle(governance.circles);

      const highestCircleCommonMembers = (
        await CommonMembersSubcollection(commonId)
          .where("circleIds", "array-contains", highestCircle.id)
          .get()
      ).docs.map((doc) => doc.data().userId);

      const bccRecepients = await getUserEmails(highestCircleCommonMembers, {
        userIds: [proposalFundsRecipient.uid],
      });

      return {
        proposalData: proposal,
        proposerData: proposalOwnerData,
        proposalFundsRecipient,
        bccRecepients,
      };
    },
    notification: async ({
      proposalData,
    }: {
      proposalData: FundsAllocation;
    }) => {
      return {
        title: "You haven't uploaded the invoices!",
        body: `Your funding proposal (${proposalData.data.args.title}) was approved but you still didn't upload any invoices to make the transfer.`,
        image: "",
        path: `${env.endpoints.appDomain}/invoices/submission/${proposalData.id}`,
      };
    },
    userFilter: async (proposal: FundsAllocation) =>
      proposal.data.tracker.invoicesNotUploadedNotificationsCounter <
      NOTIFICATIONS_CONFIG.MAX_INVOICES_NOT_UPLOADED_NOTIFICATIONS_COUNT
        ? [proposal.data.args.proposerId]
        : [],
  },
  [EVENT_TYPES.FUNDING_REQUEST_TRUSTEE_REJECTED]: {
    data: async (objectId: string) => {
      const proposalData = (await proposalsDb.get(
        objectId,
        true
      )) as FundsAllocation;

      const common = await commonsDb.get(proposalData.data.args.commonId, true);
      const governance = await governanceDb.get({ commonId: common.id }, true);
      const proposer = await userDb.get(
        proposalData.data.args.proposerId,
        true
      );

      const highestCircle = getHighestCircle(governance.circles);

      const highestCircleCommonMembers = (
        await CommonMembersSubcollection(common.id)
          .where("circleIds", "array-contains", highestCircle.id)
          .get()
      ).docs.map((doc) => doc.data().userId);

      const bccRecepients = await getUserEmails(highestCircleCommonMembers, {
        userIds: [proposer.uid],
      });

      return {
        proposalData,
        proposerData: proposer,
        bccRecepients,
      };
    },
    notification: async ({
      proposalData,
    }: {
      proposalData: FundsAllocation;
    }) => {
      return {
        title: "Invoices were rejected.",
        body: `Proposal: ${proposalData.data.args.title}, please reupload.`,
        image: "",
        path: `${env.endpoints.appDomain}/invoices/submission/${proposalData.id}`,
      };
    },
    userFilter: async (proposal: FundsAllocation) => [
      proposal.data.args.proposerId,
    ],
  },
};
