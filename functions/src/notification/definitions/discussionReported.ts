import { commonsDb } from "../../commons/db";
import { discussionDb } from "../../discussion/db";
import { getUserFullName } from "../../reports/utils/getUserFullName";
import { env } from "../../shared/configs/env";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums/EMAIL_TEMPLATES";
import { User, IDynamicTemplateArgs } from "../../shared/interfaces";
import { Common } from "../../shared/interfaces/commons/Common";
import { userDb } from "../../users/db";
import { CommonError } from "../../util/errors";
import { getCommonLink } from "../../util/getCommonLink";
import { notifyModerators } from "../business/notifyModerators";


export const discussionReported = {
    data: async (discussionId: string) => {
        const discussion = (await discussionDb.getDiscussion(discussionId, true));
        const commonId = discussion.commonId;

        const path = `Discussions/${commonId}/${discussionId}`;

        if (!discussion?.moderation?.reporter)
            throw new CommonError("EVENT_TYPES.DISCUSSION_REPORTED - discussion?.moderation?.reporter is not defined",
                { discussion, commonId })

        return {
            discussion,
            reporter: (await userDb.get(discussion?.moderation?.reporter, true)),
            commonData: (await commonsDb.get(commonId, true)),
            path
        };
    },
    notification: async ({ reporter, commonData, path }: { reporter: User, commonData: Common, path: string }): Promise<Record<string, string>> => notifyModerators(reporter, commonData, path, 'post'),
    email: ({ commonData, reporter }: {
        commonData: Common;
        reporter: User;
    }): IDynamicTemplateArgs => {
        return {
            dest: env.mail.adminMail,
            templateId: EMAIL_TEMPLATE_IDS.CONTENT_REPORTED_ADMIN_EN,
            templateName: "CONTENT_REPORTED_ADMIN_EN [Discussion]",
            dynamicTemplateData: {
                commonName: commonData.name,
                commonId: commonData.id,
                commonLink: getCommonLink(commonData.id),
                userName: getUserFullName(reporter),
                userId: reporter.uid,
                userEmail: reporter.email,
                contentType: 'post',
            }
        };
    }
}