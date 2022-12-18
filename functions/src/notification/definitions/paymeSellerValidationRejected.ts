import { env } from "../../shared/configs/env";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums/EMAIL_TEMPLATES";
import { User, IDynamicTemplateArgs } from "../../shared/interfaces";
import { userDb } from "../../users/db";

export const paymeSellerValidationRejected = {
    data: async (userId: string) => {
        const user = await userDb.get(userId, true);
        return {
            user
        };
    },
    email: ({ user }: {
        user: User;
    }): IDynamicTemplateArgs[] => ([{
        dest: user.email,
        templateId: EMAIL_TEMPLATE_IDS.PAYME_SELLER_VALIDATION_REJECTED_USER_EN,
        templateName: 'PAYME_SELLER_VALIDATION_REJECTED_USER_EN',
        dynamicTemplateData: {
            firstName: user.firstName,
            fromEmail: env.mail.payoutEmail,
        }
    }])
}