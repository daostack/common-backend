import { commonsDb } from "../../commons/db";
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


export const proposalReported = {
    data: async (proposalId: string) => {
        const proposalData = (await proposalsDb.get(proposalId, true));
        const commonData = (await commonsDb.get(proposalData.data.args.commonId, true));
        const type = proposalData.type.toString().replace(/_/g, ' ').toLowerCase()

        if (!proposalData?.moderation?.reporter)
            throw new CommonError("EVENT_TYPES.PROPOSAL_REPORTED - proposalData?.moderation?.reporter is not defined",
                { proposalData, commonData })

        return {
            reporter: (await userDb.get(proposalData?.moderation?.reporter, true)),
            commonData,
            path: `ProposalScreen/${commonData.id}/${proposalData.id}`,
            type,
        };
    },
    notification: async (
        { reporter, commonData, path, type }:
            { reporter: User, commonData: Common, path: string, type: string }
    ): Promise<Record<string, string>> => notifyModerators(reporter, commonData, path, type),
    email: ({ commonData, reporter }: {
        commonData: Common;
        reporter: User;
    }): IDynamicTemplateArgs => {
        return {
            dest: env.mail.adminMail,
            templateId: EMAIL_TEMPLATE_IDS.CONTENT_REPORTED_ADMIN_EN,
            templateName: "CONTENT_REPORTED_ADMIN_EN [Proposal]",
            dynamicTemplateData: {
                commonName: commonData.name,
                commonId: commonData.id,
                commonLink: getCommonLink(commonData.id),
                userName: getUserFullName(reporter),
                userId: reporter.uid,
                userEmail: reporter.email,
                contentType: 'proposal',
            }
        };
    }
}