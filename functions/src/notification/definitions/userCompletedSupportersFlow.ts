import { commonsDb } from "../../commons/db/common";
import { CommonMembersSubcollection } from "../../commons/db/commonMembers/CommonMembersSubcollection";
import { getHighestCircle } from "../../governance/business/getHighestCircle";
import { governanceDb } from "../../governance/db";
import { paymentDb } from "../../payments/db/payments";
import { proposalsDb } from "../../proposals/db/proposals";
import { formatPrice } from "../../reports/utils/formatPrice";
import { getUserFullName } from "../../reports/utils/getUserFullName";
import { db } from "../../settings";
import { env } from "../../shared/configs/env";
import { COLLECTIONS } from "../../shared/enums/COLLECTIONS";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums/EMAIL_TEMPLATES";
import { User, IDynamicTemplateArgs } from "../../shared/interfaces";
import { Common } from "../../shared/interfaces/commons/Common";
import { MemberAdmittance } from "../../shared/interfaces/governance/proposals/MemberAdmittance";
import { Payment } from "../../shared/interfaces/payments/Payment";
import { userDb } from "../../users/db";
import { getUserEmails } from "../utils/getUserEmails";

export const userCompletedSupportersFlow = {
    data: async (proposalId: string) => {
        const proposal = await proposalsDb.get(proposalId, true) as MemberAdmittance
        const proposer = await userDb.get(proposal.data.args.proposerId, true);
        const common = await commonsDb.get(proposal.data.args.commonId, true);
        const payment = proposal.data?.paymentId ? await paymentDb.get(proposal.data.paymentId, false) : undefined

        const [supportersFlowData] = (await db.collection(COLLECTIONS.SupportersFlowTracker).where("memberAdmittaceProposalId", "==", proposal.id).get()).docs

        const governance = await governanceDb.get({ commonId: common.id }, true)

        const highestCircle = getHighestCircle(governance.circles)

        const highestCircleCommonMembers = (await CommonMembersSubcollection(common.id)
            .where('circleIds', 'array-contains', highestCircle.id).get())
            .docs.map(doc => doc.data().userId)

        const bccRecepients = await getUserEmails(highestCircleCommonMembers, { userIds: [proposer.uid] })

        return {
            proposer,
            common,
            proposal,
            payment,
            supportersFlowData,
            bccRecepients
        }
    },
    email: ({
        proposer,
        common,
        payment,
        supportersFlowData,
        bccRecepients
    }: {
        proposer: User,
        common: Common,
        proposal: MemberAdmittance,
        payment: Payment | undefined
        supportersFlowData: {
            userWhatsapp: boolean,
            receiveEmails: boolean
        } | undefined,
        bccRecepients: string[]
    }): IDynamicTemplateArgs[] => {
        const emailsToSend: IDynamicTemplateArgs[] = []

        if (proposer.email) emailsToSend.push({
            dest: proposer.email,
            bcc: [...bccRecepients, env.mail.sender],
            templateId: EMAIL_TEMPLATE_IDS.USER_COMPLETED_SUPPORTERS_FLOW,
            dynamicTemplateData: {
                "userName": getUserFullName(proposer),
                "commonName": common.name,
                "supportSum": payment ? formatPrice(payment.price) : 0,
                "transactionId": payment ? payment.id : "-"
            }
        })

        emailsToSend.push({
            dest: env.mail.sender,
            templateId: EMAIL_TEMPLATE_IDS.USER_COMPLETED_SUPPORTERS_FLOW_ADMIN,
            dynamicTemplateData: {
                userName: getUserFullName(proposer),
                commonName: common.name,
                supportSum: payment ? formatPrice(payment.price) : 0,
                transactionId: payment ? payment.id : '',
                userEmail: proposer.email,
                userCountry: proposer.country,
                userPhone: proposer.phoneNumber,
                userAbout: '',
                userIntro: proposer.intro,
                receiveEmails: supportersFlowData?.receiveEmails,
                userWhatsapp: supportersFlowData?.userWhatsapp
            }
        })

        return emailsToSend
    }
}