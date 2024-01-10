import { commonsDb } from "../../commons/db/common";
import { discussionDb, discussionMessageDb } from "../../discussion/db";
import { proposalsDb } from "../../proposals/db/proposals";
import { getUserFullName } from "../../reports/utils/getUserFullName";
import { env } from "../../shared/configs";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums";
import { User, IDynamicTemplateArgs, Common } from "../../shared/interfaces";
import { userDb } from "../../users/db";
import { CommonError } from "../../util/errors";
import { getCommonLink } from "../../util/getCommonLink";

export const discussionMessageReported = {
  data: async (messageId: string) => {
    const discussionMessage = await discussionMessageDb.getDiscussionMessage(
      messageId,
      true
    );
    const discussion = await discussionDb.getDiscussion(
      discussionMessage.discussionId,
      true
    );
    const commonId =
      discussion.commonId ||
      (await proposalsDb.get(discussionMessage.discussionId, true))?.data.args
        .commonId;

    const path = discussion.proposalId
      ? `ProposalScreen/${commonId}/${discussionMessage.discussionId}/1` // 1 is tabIndex of chats in ProposalScreen
      : `Discussions/${commonId}/${discussionMessage.discussionId}`;

    if (!discussionMessage?.moderation?.reporter)
      throw new CommonError(
        "EVENT_TYPES.DISCUSSION_MESSAGE_REPORTED - discussionMessage?.moderation?.reporter is not defined",
        { discussionMessage, commonId }
      );

    return {
      reporter: await userDb.get(discussionMessage?.moderation?.reporter, true),
      commonData: await commonsDb.get(commonId, true),
      path,
    };
  },
  email: async ({
    commonData,
    reporter,
  }: {
    commonData: Common;
    reporter: User;
    bccRecepients: string[];
  }): Promise<IDynamicTemplateArgs[]> => [
    {
      dest: {
        type: "emails",
        emails: [env.mail.adminMail],
      },
      templateId: EMAIL_TEMPLATE_IDS.CONTENT_REPORTED_ADMIN_EN,
      dynamicTemplateData: {
        commonName: commonData.name,
        commonId: commonData.id,
        commonLink: getCommonLink(commonData.id),
        userName: getUserFullName(reporter),
        userId: reporter.uid,
        userEmail: reporter.email,
        contentType: "comment",
      },
    },
  ],
};
