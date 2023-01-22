import { commonsDb } from "../../commons/db/common";
import { CommonMembersSubcollectionDb } from "../../commons/db/commonMembers";
import { proposalsDb } from "../../proposals/db/proposals";
import { getUserFullName } from "../../reports/utils/getUserFullName";
import { env } from "../../shared/configs/env";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums/EMAIL_TEMPLATES";
import { User, IDynamicTemplateArgs } from "../../shared/interfaces";
import { Common } from "../../shared/interfaces/commons/Common";
import { RemoveCircle } from "../../shared/interfaces/governance/proposals/RemoveCircle";
import { userDb } from "../../users/db";
import { getProposalLink } from "../../util/getProposalLink";
import { getUserEmails } from "../utils/getUserEmails";

export const removeCircleProposalAccepted = {
    data: async (proposalId: string) => {
        const proposal = await proposalsDb.get(proposalId, true) as RemoveCircle
        const proposer = await userDb.get(proposal.data.args.proposerId, true);
        const common = await commonsDb.get(proposal.data.args.commonId, true);

        const allCommonMembers = (await CommonMembersSubcollectionDb.getMany({ commonId: common.id })).map(commonMember => commonMember.userId)
        const bccRecepients = await getUserEmails(allCommonMembers, { userIds: [proposer.uid] })

        return {
            proposer,
            proposal,
            common,
            bccRecepients
        }
    },

    email: ({
        proposer,
        proposal,
        common,
        bccRecepients
    }: {
        proposer: User,
        proposal: RemoveCircle,
        common: Common,
        bccRecepients: string[]
    }): IDynamicTemplateArgs[] => {
        const emailsToSend: IDynamicTemplateArgs[] = []

        if (proposer.email) emailsToSend.push({
            dest: proposer.email,
            bcc: [...bccRecepients, env.mail.sender],
            templateId: EMAIL_TEMPLATE_IDS.PROPOSAL_ACCEPTED_USER,
            dynamicTemplateData: {
                "proposerName": getUserFullName(proposer),
                "proposalTitle": proposal.data.args.title,
                "commonName": common.name,
                "proposalLink": getProposalLink(proposal.id)
            }
        })

        return emailsToSend
    }
}

