import { commonsDb } from "../../commons/db/common";
import { commonFeedDb } from "../../commons/db/commonFeed";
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
  Common,
  CommonFeedObject,
  CommonMember,
  RemoveCircle,
} from "../../shared/interfaces";
import { userDb } from "../../users/db";
import { getCommonLink } from "../../util/getCommonLink";

import { isValidEmail } from "../utils/getUserEmails";

export const removeCircleProposalAccepted = {
  data: async (proposalId: string) => {
    const proposal = (await proposalsDb.get(proposalId, true)) as RemoveCircle;
    const common = await commonsDb.get(proposal.data.args.commonId, true);
    const governance = await governanceDb.get({ commonId: common.id }, true);
    const proposer = await userDb.get(proposal.data.args.proposerId, true);
    const parentCommonName = common?.directParent?.commonId
      ? (await commonsDb.get(common?.directParent?.commonId, true)).name
      : "";

    const highestCircle = getHighestCircle(governance.circles);

    const highestCircleCommonMembers = (
      await CommonMembersSubcollection(common.id)
        .where("circleIds", "array-contains", highestCircle.id)
        .get()
    ).docs.map((doc) => doc.data());

    const feedItem = await commonFeedDb.get(
      {
        id: proposal.id,
        commonId: common.id,
      },
      false
    );

    return {
      proposer,
      proposal,
      common,
      highestCircleCommonMembers,
      parentCommonName,
      feedItem,
    };
  },

  email: async ({
    proposer,
    proposal,
    common,
    highestCircleCommonMembers,
    parentCommonName,
    feedItem,
  }: {
    proposer: User;
    proposal: RemoveCircle;
    common: Common;
    highestCircleCommonMembers: CommonMember[];
    parentCommonName: string;
    feedItem: CommonFeedObject;
  }): Promise<IDynamicTemplateArgs[]> => {
    const emailsToSend: IDynamicTemplateArgs[] = [];

    const usedAddresses = new Set<string>();

    const {
      global: { votingDuration, discussionDuration, quorum },
    } = proposal;

    if (votingDuration === 0 && discussionDuration === 0 && quorum === 0) {
      return emailsToSend;
    }

    if (proposer?.email) {
      usedAddresses.add(proposer.email);
      emailsToSend.push({
        ...(proposer.email
          ? {
              dest: { type: "users", users: [proposer] },
              bcc: {
                type: "emails",
                emails: [env.mail.sender],
              },
            }
          : {
              dest: { type: "emails", emails: [env.mail.sender] },
            }),
        templateId: EMAIL_TEMPLATE_IDS.PROPOSAL_ACCEPTED_USER,
        dynamicTemplateData: {
          proposerName: getUserFullName(proposer),
          proposalTitle: proposal.data.args.title,
          commonName: common.name,
          proposalLink: `${getCommonLink(common.id)}?item=${feedItem.id}`,
        },
      });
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

            emailsToSend.push({
              dest: {
                type: "users",
                users: [user],
              },
              templateId: EMAIL_TEMPLATE_IDS.PROPOSAL_ACCEPTED_LEADERS_EN,
              dynamicTemplateData: {
                userName: getUserFullName(user),
                commonName: parentCommonName ? parentCommonName : common.name,
                projectName: parentCommonName ? common.name : "",
                proposalLink: `${getCommonLink(common.id)}?item=${feedItem.id}`,
                proposalName: proposal.data.args.title,
                proposerName: getUserFullName(proposer),
                proposalTitle: proposal.data.args.title,
              },
            });
          }
        } catch (e) {
          logger.error("Could not send email", e);
        }
      })
    );

    return emailsToSend;
  },
};
