import { commonsDb } from "../../commons/db/common";
import { getUserFullName } from "../../reports/utils/getUserFullName";
import { env } from "../../shared/configs/env";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums/EMAIL_TEMPLATES";
import { IDynamicTemplateArgs, User } from "../../shared/interfaces";
import { Common } from "../../shared/interfaces/commons/Common";
import { userDb } from "../../users/db";
import { getCommonLink } from "../../util/getCommonLink";

export const commonCreated = {
    data: async (objectId: string) => {
        const commonData = (await commonsDb.get(objectId, true));
        return {
            commonData,
            userData: await userDb.get(commonData.founderId, true)
        };
    },
    email: ({ commonData, userData }: {
        commonData: Common;
        userData: User;
    }): IDynamicTemplateArgs[] => {

        if (commonData?.directParent?.commonId) return []

        const emailsToSend: IDynamicTemplateArgs[] = []

        if (userData.email) emailsToSend.push({
            dest: userData.email,
            templateId: EMAIL_TEMPLATE_IDS.COMMON_CREATED_USER_EN,
            dynamicTemplateData: {
                userName: getUserFullName(userData),
                commonName: commonData.name,
                commonLink: getCommonLink(commonData.id),
                fromEmail: env.mail.sender,
            }
        })

        emailsToSend.push({
            dest: env.mail.adminMail,
            templateId: EMAIL_TEMPLATE_IDS.COMMON_CREATED_ADMIN_EN,
            dynamicTemplateData: {
                userId: userData.uid,
                commonLink: getCommonLink(commonData.id),
                userName: getUserFullName(userData),
                userEmail: userData.email,
                commonCreatedOn: new Date().toDateString(),
                logInfo: 'Successfully created common',
                commonId: commonData.id,
                commonName: commonData.name,
                tagline: commonData.byline,
                about: commonData.description,
            }
        })

        return emailsToSend
    }
}