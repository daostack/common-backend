import { commonsDb } from "../../commons/db";
import { discussionMessageDb } from "../../discussion/db";
import { proposalsDb } from "../../proposals/db/proposals";
import { getUserFullName } from "../../reports/utils/getUserFullName";
import { env } from "../../shared/configs/env";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums/EMAIL_TEMPLATES";
import { User, IDynamicTemplateArgs } from "../../shared/interfaces";
import { Common } from "../../shared/interfaces/commons/Common";
import { userDb } from "../../users/db";
import { CommonError } from "../../util/errors";
import { getCommonLink } from "../../util/getCommonLink";
import { notifyModerators } from "../business/notifyModerators";


export const discussionMessageReported = {
    data: async (messageId: string) => {
        const discussionMessage = await discussionMessageDb.getDiscussionMessage(messageId, true);
        const commonId = discussionMessage.commonId
            || (await proposalsDb.get(discussionMessage.discussionId, true))?.data.args.commonId;

        const path = discussionMessage.commonId
            ? `Discussions/${commonId}/${discussionMessage.discussionId}`
            : `ProposalScreen/${commonId}/${discussionMessage.discussionId}/1`; // 1 is tabIndex of chats in ProposalScreen

        if (!discussionMessage?.moderation?.reporter)
            throw new CommonError("EVENT_TYPES.DISCUSSION_MESSAGE_REPORTED - discussionMessage?.moderation?.reporter is not defined",
                { discussionMessage, commonId })

        return {
            reporter: (await userDb.get(discussionMessage?.moderation?.reporter, true)),
            commonData: (await commonsDb.get(commonId, true)),
            path
        };
    },
    notification: async (
        { reporter, commonData, path }:
            { reporter: User, commonData: Common, path: string }
    ): Promise<Record<string, string>> => notifyModerators(reporter, commonData, path, 'comment'),
    email: ({ commonData, reporter }: {
        commonData: Common;
        reporter: User;
    }): IDynamicTemplateArgs => {
        return {
            dest: env.mail.adminMail,
            templateId: EMAIL_TEMPLATE_IDS.CONTENT_REPORTED_ADMIN_EN,
            templateName: "CONTENT_REPORTED_ADMIN_EN [Discussion message]",
            dynamicTemplateData: {
                commonName: commonData.name,
                commonId: commonData.id,
                commonLink: getCommonLink(commonData.id),
                userName: getUserFullName(reporter),
                userId: reporter.uid,
                userEmail: reporter.email,
                contentType: 'comment',
            }
        };
    }
}