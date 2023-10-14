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

export const fundingRequestTrusteeRejected = {
  data: async (objectId: string) => {
    const proposalData = (await proposalsDb.get(
      objectId,
      true
    )) as FundsAllocation;

    const common = await commonsDb.get(proposalData.data.args.commonId, true);
    const governance = await governanceDb.get({ commonId: common.id }, true);
    const proposer = await userDb.get(proposalData.data.args.proposerId, true);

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
  email: async ({
    proposerData,
    proposalData,
    bccRecepients,
  }: {
    proposerData: User;
    proposalData: FundsAllocation;
    bccRecepients: string[];
  }): Promise<IDynamicTemplateArgs[]> => {
    const emailsToSend: IDynamicTemplateArgs[] = [];

    emailsToSend.push({
      from: env.mail.payoutEmail,
      dest: proposerData.email
        ? { type: "users", users: [proposerData] }
        : { type: "emails", emails: [env.mail.sender] },
      bcc: {
        type: "emails",
        emails: proposerData.email
          ? [...bccRecepients, env.mail.sender]
          : bccRecepients,
      },
      templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_INVOICES_REJECTED_USER_EN,
      dynamicTemplateData: {
        proposalId: proposalData.id,
        proposerName: getUserFullName(proposerData),
        uploadInvoicesPageLink: `${env.endpoints.appDomain}/invoices/submission/${proposalData.id}`,
        rejectionReason: proposalData.data.legal.payoutDocsRejectionReason,
        proposalName: `${proposalData.data.args.title} ${
          !proposerData.email && "(Proposer has no Email address!)"
        }`,
      },
    });

    emailsToSend.push({
      dest: {
        type: "emails",
        emails: [env.mail.adminMail],
      },
      templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_INVOICES_REJECTED_ADMIN_EN,
      dynamicTemplateData: {
        proposalId: proposalData.id,
        proposerEmail: proposerData.email,
        proposerId: proposerData.uid,
        rejectionReason: proposalData.data.legal.payoutDocsRejectionReason,
        proposalName: proposalData.data.args.title,
      },
    });

    return emailsToSend;
  },
};
