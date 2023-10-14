import { commonsDb } from "../../commons/db/common";
import { CommonMembersSubcollection } from "../../commons/db/commonMembers/CommonMembersSubcollection";
import { getHighestCircle } from "../../governance/business/getHighestCircle";
import { governanceDb } from "../../governance/db";
import { paymentDb } from "../../payments/db/payments";
import { getUserFullName } from "../../reports/utils/getUserFullName";
import { db } from "../../settings";
import { env } from "../../shared/configs";
import {
  COLLECTIONS,
  EMAIL_TEMPLATE_IDS,
  PAYMENT_STATUSES,
  PROPOSALS,
} from "../../shared/enums";
import {
  User,
  IDynamicTemplateArgs,
  Common,
  CommonMember,
  MemberAdmittance,
} from "../../shared/interfaces";
import { userDb } from "../../users/db";
import { getCommonLink } from "../../util/getCommonLink";
import { isValidEmail } from "../utils/getUserEmails";

export const commonMemberAdded = {
  data: async (commonId: string, userId?: string) => {
    const proposalData = (
      await db
        .collection(COLLECTIONS.Proposals)
        .where("type", "==", PROPOSALS.MEMBER_ADMITTANCE)
        .where("data.args.commonId", "==", commonId)
        .where("data.args.proposerId", "==", userId)
        .get()
    ).docs[0]?.data() as MemberAdmittance;

    const common = await commonsDb.get(proposalData.data.args.commonId, true);
    const proposer = await userDb.get(proposalData.data.args.proposerId, true);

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
  email: async ({
    commonData,
    proposalData,
    didPaymentFail,
    proposer,
    highestCircleCommonMembers,
    parentCommonName,
  }: {
    commonData: Common;
    proposer: User;
    didPaymentFail: boolean;
    highestCircleCommonMembers: CommonMember[];
    parentCommonName: string;
    proposalData: MemberAdmittance;
  }): Promise<IDynamicTemplateArgs[]> => {
    const emailsToSend: IDynamicTemplateArgs[] = [];

    const usedAddresses = new Set<string>();

    const {
      global: { votingDuration, discussionDuration, quorum },
    } = proposalData;

    if (votingDuration === 0 && discussionDuration === 0 && quorum === 0) {
      return emailsToSend;
    }

    await Promise.all(
      highestCircleCommonMembers.map(async (commonMember) => {
        const user = await userDb.get(commonMember.userId, false);

        if (!user || !user.email) return;

        try {
          if (
            user.email &&
            (await isValidEmail(user.email)) &&
            !usedAddresses.has(user.email)
          ) {
            usedAddresses.add(user.email);

            if (didPaymentFail) {
              emailsToSend.push({
                dest: {
                  type: "users",
                  users: [user],
                },
                templateId:
                  EMAIL_TEMPLATE_IDS.JOINED_COMMON_BUT_PAYMENT_FAILED_LEADERS_EN,
                dynamicTemplateData: {
                  userName: getUserFullName(user),
                  commonName: parentCommonName
                    ? parentCommonName
                    : commonData.name,
                  projectName: parentCommonName ? commonData.name : "",
                  commonLink: getCommonLink(commonData.id),
                  otherUserName: getUserFullName(proposer),
                },
              });
            } else {
              emailsToSend.push({
                dest: {
                  type: "users",
                  users: [user],
                },
                templateId: EMAIL_TEMPLATE_IDS.COMMON_MEMBER_ADDED_LEADERS_EN,
                dynamicTemplateData: {
                  userName: getUserFullName(user),
                  commonName: parentCommonName
                    ? parentCommonName
                    : commonData.name,
                  projectName: parentCommonName ? commonData.name : "",
                  commonLink: getCommonLink(commonData.id),
                  otherUserName: getUserFullName(proposer),
                },
              });
            }
          }
        } catch (e) {
          logger.error("Could not send email", e);
        }
      })
    );

    if (proposer?.email) {
      if (didPaymentFail) {
        emailsToSend.push({
          dest: {
            type: "users",
            users: [proposer],
          },
          bcc: {
            type: "emails",
            emails: [env.mail.sender],
          },
          templateId:
            EMAIL_TEMPLATE_IDS.JOINED_COMMON_BUT_PAYMENT_FAILED_USER_EN,
          dynamicTemplateData: {
            userName: getUserFullName(proposer),
            commonLink: getCommonLink(commonData.id),
            commonName: commonData.name,
            fromEmail: env.mail.sender,
          },
        });
      } else {
        emailsToSend.push({
          dest: {
            type: "users",
            users: [proposer],
          },
          bcc: {
            type: "emails",
            emails: [env.mail.sender],
          },
          templateId: EMAIL_TEMPLATE_IDS.COMMON_MEMBER_ADDED_USER_EN,
          dynamicTemplateData: {
            userName: getUserFullName(proposer),
            commonLink: getCommonLink(commonData.id),
            commonName: commonData.name,
            fromEmail: env.mail.sender,
          },
        });
      }
    }

    return emailsToSend;
  },
};
