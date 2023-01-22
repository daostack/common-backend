import { commonsDb } from "../../commons/db/common";
import { getUserFullName } from "../../reports/utils/getUserFullName";
import { env } from "../../shared/configs/env";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums/EMAIL_TEMPLATES";
import { User, IDynamicTemplateArgs } from "../../shared/interfaces";
import { Common } from "../../shared/interfaces/commons/Common";
import { userDb } from "../../users/db";
import { getCommonLink } from "../../util/getCommonLink";

export const commonWhitelisted = {
    data: async (commonId: string) => {
        const commonData = (await commonsDb.get(commonId, true));
        return {
            commonData,
            userData: await userDb.get(commonData.founderId, true)
        };
    },
    notification: async ({ commonData }: {
        commonData: Common;
    }) => {
        return {
            title: 'A new Common was just featured!',
            body: `A new Common was just featured: "${commonData.name}". You might want to check it out.`,
            image: commonData.image || '',
            path: `CommonProfile/${commonData.id}`
        };
    },
    email: ({ commonData, userData }: {
        commonData: Common;
        userData: User;
    }): IDynamicTemplateArgs[] => {
        const emailsToSend: IDynamicTemplateArgs[] = []

        if (userData.email) emailsToSend.push({
            dest: userData.email,
            templateId: EMAIL_TEMPLATE_IDS.COMMON_FEATURED_USER_EN,
            dynamicTemplateData: {
                commonName: commonData.name,
                commonLink: getCommonLink(commonData.id),
                userName: getUserFullName(userData),
                fromEmail: env.mail.sender,
            }
        })

        return emailsToSend
    }
}