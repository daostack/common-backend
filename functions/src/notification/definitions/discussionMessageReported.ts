import { commonsDb } from "../../commons/db/common";
import { CommonMembersSubcollection } from "../../commons/db/commonMembers/CommonMembersSubcollection";
import { discussionMessageDb } from "../../discussion/db";
import { getHighestCircle } from "../../governance/business/getHighestCircle";
import { governanceDb } from "../../governance/db";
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
import { getUserEmails } from "../utils/getUserEmails";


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

        const governance = await governanceDb.get({ commonId }, true)

        const highestCircle = getHighestCircle(governance.circles)

        const highestCircleCommonMembers = (await CommonMembersSubcollection(commonId)
            .where('circleIds', 'array-contains', highestCircle.id).get())
            .docs.map(doc => doc.data().userId)

        const bccRecepients = await getUserEmails(highestCircleCommonMembers, {})

        return {
            reporter: (await userDb.get(discussionMessage?.moderation?.reporter, true)),
            commonData: (await commonsDb.get(commonId, true)),
            path,
            bccRecepients
        };
    },
    notification: async (
        { reporter, commonData, path }:
            { reporter: User, commonData: Common, path: string }
    ): Promise<Record<string, string>> => notifyModerators(reporter, commonData, path, 'comment'),
    email: ({ commonData, reporter, bccRecepients }: {
        commonData: Common;
        reporter: User;
        bccRecepients: string[]
    }): IDynamicTemplateArgs[] => [{
        dest: env.mail.adminMail,
        bcc: [...bccRecepients],
        templateId: EMAIL_TEMPLATE_IDS.CONTENT_REPORTED_ADMIN_EN,
        dynamicTemplateData: {
            commonName: commonData.name,
            commonId: commonData.id,
            commonLink: getCommonLink(commonData.id),
            userName: getUserFullName(reporter),
            userId: reporter.uid,
            userEmail: reporter.email,
            contentType: 'comment',
        }
    }]
}