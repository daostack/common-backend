import { commonsDb } from "../../commons/db/common";
import { CommonMembersSubcollection } from "../../commons/db/commonMembers/CommonMembersSubcollection";
import { getHighestCircle } from "../../governance/business/getHighestCircle";
import { governanceDb } from "../../governance/db";
import { proposalsDb } from "../../proposals/db/proposals";
import { getUserFullName } from "../../reports/utils/getUserFullName";
import { env } from "../../shared/configs";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums";
import {
  User,
  IDynamicTemplateArgs,
  FundsAllocation,
} from "../../shared/interfaces";
import { userDb } from "../../users/db";
import { getUserEmails } from "../utils/getUserEmails";

export const proposerFundingRequestTransferCompleted = {
  data: async (objectId: string) => {
    const proposalData = (await proposalsDb.get(
      objectId,
      true
    )) as FundsAllocation;
    const commonData = await commonsDb.get(
      proposalData.data.args.commonId,
      true
    );
    const proposalOwnerData = await userDb.get(
      proposalData.data.args.proposerId,
      true
    );
    const governance = await governanceDb.get(
      { commonId: commonData.id },
      true
    );

    const proposalFundsRecipient = proposalData.data.args.otherMemberId
      ? await userDb.get(proposalData.data.args.otherMemberId, true)
      : proposalOwnerData;
    const commonOwnerData = await userDb.get(commonData.founderId, true);
    const highestCircle = getHighestCircle(governance.circles);

    const highestCircleCommonMembers = (
      await CommonMembersSubcollection(commonData.id)
        .where("circleIds", "array-contains", highestCircle.id)
        .get()
    ).docs.map((doc) => doc.data().userId);
    const bccRecepientsHighestCircle = await getUserEmails(
      highestCircleCommonMembers,
      {
        userIds: [proposalFundsRecipient.uid],
      }
    );

    return {
      proposalOwnerData,
      proposalFundsRecipient,
      commonOwnerData,
      proposalData,
      bccRecepientsHighestCircle,
    };
  },
  email: async ({
    commonOwnerData,
    proposalData,
    proposalFundsRecipient,
    bccRecepientsHighestCircle,
  }: {
    proposalOwnerData: User;
    commonOwnerData: User;
    proposalFundsRecipient: User;
    proposalData: FundsAllocation;
    bccRecepientsHighestCircle: string[];
    bccRecepientsAllCommonMembers: string[];
  }): Promise<IDynamicTemplateArgs[]> => {
    const emailsToSend: IDynamicTemplateArgs[] = [];

    emailsToSend.push({
      from: env.mail.payoutEmail,
      ...(proposalFundsRecipient.email
        ? {
            dest: { type: "users", users: [proposalFundsRecipient] },
            bcc: {
              type: "emails",
              emails: [env.mail.sender],
            },
          }
        : {
            dest: { type: "emails", emails: [env.mail.sender] },
          }),
      templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_TRANSFER_COMPLETED_USER_EN,
      dynamicTemplateData: {
        userName: getUserFullName(proposalFundsRecipient),
        userId: proposalFundsRecipient.uid,
        proposalName: proposalData.data.args.title,
        proposalId: proposalData.id,
      },
    });

    emailsToSend.push({
      from: env.mail.payoutEmail,
      bcc: {
        type: "emails",
        emails: bccRecepientsHighestCircle,
      },
      dest: commonOwnerData
        ? { type: "users", users: [commonOwnerData] }
        : { type: "emails", emails: [env.mail.sender] },
      templateId:
        EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_TRANSFER_COMPLETED_COMMON_OWNER_EN,
      dynamicTemplateData: {
        userName: getUserFullName(commonOwnerData),
        proposalName: proposalData.data.args.title,
        proposalId: proposalData.id,
        commonId: proposalData.data.args.commonId,
      },
    });

    emailsToSend.push({
      dest: {
        type: "emails",
        emails: [env.mail.adminMail],
      },
      templateId:
        EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_TRANSFER_COMPLETED_ADMIN_EN,
      dynamicTemplateData: {
        proposalName: proposalData.data.args.title,
        proposalId: proposalData.id,
        proposerId: proposalData.data.args.proposerId,
        commonId: proposalData.data.args.commonId,
      },
    });

    return emailsToSend;
  },
};
