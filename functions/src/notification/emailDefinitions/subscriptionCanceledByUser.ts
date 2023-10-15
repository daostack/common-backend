import dayjs from "dayjs";
import { commonsDb } from "../../commons/db/common";
import { CommonMembersSubcollection } from "../../commons/db/commonMembers/CommonMembersSubcollection";
import { getHighestCircle } from "../../governance/business/getHighestCircle";
import { governanceDb } from "../../governance/db";
import { env } from "../../shared/configs";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums";
import {
  Subscription,
  User,
  IDynamicTemplateArgs,
  Common,
} from "../../shared/interfaces";
import { subscriptionDb } from "../../subscriptions/db";
import { userDb } from "../../users/db";
import { getCommonLink } from "../../util/getCommonLink";
import { getUserEmails } from "../utils/getUserEmails";

export const subscriptionCanceledByUser = {
  data: async (subscriptionId: string) => {
    const subscription = await subscriptionDb.get(subscriptionId, true);
    const user = await userDb.get(subscription.userId, true);
    const common = await commonsDb.get(subscription.commonId, true);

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
      subscription,
      user,
      common,
      bccRecepients,
    };
  },
  email: async ({
    subscription,
    user,
    common,
    bccRecepients,
  }: {
    subscription: Subscription;
    user: User;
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
      templateId: EMAIL_TEMPLATE_IDS.SUBSCRIPTION_CANCELED_USER_EN,
      dynamicTemplateData: {
        firstName: user.firstName,
        dueDate: dayjs(subscription.dueDate.toDate()).format("MMMM D, YYYY"),
        commonName: common.name,
        commonLink: getCommonLink(common.id),
        fromEmail: env.mail.payoutEmail,
      },
    });

    return emailsToSend;
  },
};
