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
import { CommonMember } from "../../shared/interfaces/commons/CommonMember";
import { MemberAdmittance } from "../../shared/interfaces/governance/proposals/MemberAdmittance";
import { Payment } from "../../shared/interfaces/payments/Payment";
import { userDb } from "../../users/db";
import { getCommonLink } from "../../util/getCommonLink";
import { isValidEmail } from "../utils/getUserEmails";

export const userCompletedSupportersFlow = {
    data: async (proposalId: string) => {
        const proposal = await proposalsDb.get(proposalId, true) as MemberAdmittance
        const proposer = await userDb.get(proposal.data.args.proposerId, true);
        const common = await commonsDb.get(proposal.data.args.commonId, true);
        const payment: Payment | undefined = proposal.data?.paymentId ? await paymentDb.get(proposal.data.paymentId, false) : undefined

        const [supportersFlowData] = (await db.collection(COLLECTIONS.SupportersFlowTracker).where("memberAdmittaceProposalId", "==", proposal.id).get()).docs

        const governance = await governanceDb.get({ commonId: common.id }, true)
        const parentCommonName = common?.directParent?.commonId ? (await commonsDb.get(common?.directParent?.commonId, true)).name : '';

        const highestCircle = getHighestCircle(governance.circles)

        const highestCircleCommonMembers = (await CommonMembersSubcollection(common.id)
            .where('circleIds', 'array-contains', highestCircle.id).get())
            .docs.map(doc => doc.data())


        return {
            proposer,
            common,
            proposal,
            payment,
            supportersFlowData,
            parentCommonName,
            highestCircleCommonMembers
        }
    },
    email: async ({
        proposer,
        common,
        payment,
        supportersFlowData,
        parentCommonName,
        highestCircleCommonMembers
    }: {
        proposer: User,
        common: Common,
        proposal: MemberAdmittance,
        payment: Payment | undefined
        supportersFlowData: {
            userWhatsapp: boolean,
            receiveEmails: boolean
        } | undefined,
        parentCommonName: string,
        highestCircleCommonMembers: CommonMember[]
    }): Promise<IDynamicTemplateArgs[]> => {
        const emailsToSend: IDynamicTemplateArgs[] = []

        const usedAddresses = new Set<string>();

        await Promise.all(highestCircleCommonMembers.map(async commonMember => {
            const user = await userDb.get(commonMember.userId, false)

            if (!user || !user.email) return;

            try {

                if (user.email && await isValidEmail(user.email) && !usedAddresses.has(user.email)) {
                    usedAddresses.add(user.email)

                    emailsToSend.push({
                        dest: user.email,
                        bcc: [env.mail.sender],
                        templateId: EMAIL_TEMPLATE_IDS.USER_COMPLETED_SUPPORTERS_FLOW_LEADERS_EN,
                        dynamicTemplateData: {
                            userName: getUserFullName(user),
                            otherUserName: getUserFullName(proposer),
                            commonName: parentCommonName ? parentCommonName : common.name,
                            projectName: parentCommonName ? common.name : '',
                            supportSum: payment ? formatPrice(payment.price) : 0,
                            transactionId: payment ? payment.id : "-",
                            commonLink: getCommonLink(common.id)
                        }
                    })
                }
            } catch (e) {
                logger.error('Could not send email', e)
            }

        }))


        if (proposer.email) emailsToSend.push({
            dest: proposer.email,
            bcc: [env.mail.sender],
            templateId: EMAIL_TEMPLATE_IDS.USER_COMPLETED_SUPPORTERS_FLOW,
            dynamicTemplateData: {
                userName: getUserFullName(proposer),
                commonName: common.name,
                supportSum: payment ? formatPrice(payment.price) : 0,
                transactionId: payment ? payment.id : "-",
                commonLink: getCommonLink(common.id)
            }
        })

        emailsToSend.push({
            dest: env.mail.sender,
            templateId: EMAIL_TEMPLATE_IDS.USER_COMPLETED_SUPPORTERS_FLOW_ADMIN,
            dynamicTemplateData: {
                userName: getUserFullName(proposer),
                commonName: parentCommonName ? parentCommonName : common.name,
                projectName: parentCommonName ? common.name : '',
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
