import { commonsDb } from "../../commons/db/common";
import { CommonMembersSubcollection } from "../../commons/db/commonMembers/CommonMembersSubcollection";
import { getHighestCircle } from "../../governance/business/getHighestCircle";
import { governanceDb } from "../../governance/db";
import { proposalsDb } from "../../proposals/db/proposals";
import { env } from "../../shared/configs";
import {
  LocaleString,
  CURRENCIES,
  EMAIL_TEMPLATE_IDS,
} from "../../shared/enums";
import {
  User,
  IDynamicTemplateArgs,
  Common,
  FundsAllocation,
} from "../../shared/interfaces";
import { userDb } from "../../users/db";
import { getUserEmails } from "../utils/getUserEmails";
import { testFlag } from "../utils/testFlag";

export const fundingRequestAcceptedInsufficientFunds = {
  data: async (objectId: string) => {
    const proposal = await proposalsDb.get(objectId, true);
    const common = await commonsDb.get(proposal.data.args.commonId, true);
    const user = await userDb.get(proposal.data.args.proposerId, true);

    const governance = await governanceDb.get({ commonId: common.id }, true);

    const highestCircle = getHighestCircle(governance.circles);

    const highestCircleCommonMembers = (
      await CommonMembersSubcollection(common.id)
        .where("circleIds", "array-contains", highestCircle.id)
        .get()
    ).docs.map((doc) => doc.data().userId);

    const bccRecepients = await getUserEmails(highestCircleCommonMembers, {
      userIds: [user.uid],
    });

    return {
      user,
      common,
      proposal,
      bccRecepients,
    };
  },
  email: async ({
    user,
    proposal,
    common,
    bccRecepients,
  }: {
    user: User;
    proposal: FundsAllocation;
    common: Common;
    bccRecepients: string[];
  }): Promise<IDynamicTemplateArgs[]> => {
    const emailsToSend: IDynamicTemplateArgs[] = [];

    emailsToSend.push({
      dest: user.email
        ? { type: "users", users: [user] }
        : { type: "emails", emails: [env.mail.sender] },
      bcc: {
        type: "emails",
        emails: user.email
          ? [...bccRecepients, env.mail.sender]
          : bccRecepients,
      },
      templateId:
        EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_ACCEPTED_INSUFFICIENT_FUNDS_USER_EN,
      dynamicTemplateData: {
        testFlag: testFlag(),
        firstName: user.firstName,
        commonName: common.name,
        proposalName: proposal.data.args.title,
        amountRequested: (
          proposal.data.args.amount.amount / 100
        ).toLocaleString(LocaleString.il, {
          style: "currency",
          currency: CURRENCIES.ILS,
        }),
        commonBalance: (common.balance.amount / 100).toLocaleString(
          LocaleString.il,
          {
            style: "currency",
            currency: CURRENCIES.ILS,
          }
        ),
        fromEmail: env.mail.sender,
      },
    });

    return emailsToSend;
  },
};
