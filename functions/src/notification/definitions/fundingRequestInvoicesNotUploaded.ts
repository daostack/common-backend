import { removeReserveAddBalance } from "../../commons/business/balance/removeReserveAddBalance";
import { CommonMembersSubcollection } from "../../commons/db/commonMembers/CommonMembersSubcollection";
import { getHighestCircle } from "../../governance/business/getHighestCircle";
import { governanceDb } from "../../governance/db";
import { proposalsDb } from "../../proposals/db/proposals";
import { getUserFullName } from "../../reports/utils/getUserFullName";
import { env } from "../../shared/configs/env";
import { NOTIFICATIONS_CONFIG } from "../../shared/configs/NOTIFICATIONS_CONFIG";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums/EMAIL_TEMPLATES";
import { EVENT_TYPES } from "../../shared/enums/EVENT_TYPES";
import { FUNDING_ALLOCATION_STATUS } from "../../shared/enums/FUNDING_ALLOCATION_STATUS";
import { User, IDynamicTemplateArgs } from "../../shared/interfaces";
import { FundsAllocation } from "../../shared/interfaces/governance/proposals/FundsAllocation";
import { userDb } from "../../users/db";
import { createEvent } from "../../util/db/eventDbService";
import { getUserEmails } from "../utils/getUserEmails";


export const fundingRequestInvoicesNotUploaded = {
    data: async (objectId: string) => {

        const { data: { tracker: { invoicesNotUploadedNotificationsCounter }, args: { proposerId, commonId } } } =
            await proposalsDb.get(objectId, true) as FundsAllocation;

        const proposal = await proposalsDb.update(
            objectId,
            {
                data: {
                    tracker: {
                        invoicesNotUploadedNotificationsCounter: invoicesNotUploadedNotificationsCounter + 1
                    }
                },
            }) as FundsAllocation;

        logger.notice({ proposalId: objectId, description: 'Weekly cron: still no invoice uploaded', data: { proposal } })

        if (proposal.data.tracker.invoicesNotUploadedNotificationsCounter > NOTIFICATIONS_CONFIG.MAX_INVOICES_NOT_UPLOADED_NOTIFICATIONS_COUNT) {
            logger.notice({ proposalId: objectId, description: 'Weekly cron: time to upload the invoices has expired', data: { proposal } })
            await proposalsDb.update(
                objectId,
                {
                    data: {
                        tracker: {
                            status: FUNDING_ALLOCATION_STATUS.EXPIRED_INVOICES_NOT_UPLOADED
                        }
                    }
                }) as FundsAllocation;

            await removeReserveAddBalance({ commonId: proposal.data.args.commonId, amount: proposal.data.args.amount });

            await createEvent({
                objectId,
                userId: proposerId,
                type: EVENT_TYPES.FUNDING_REQUEST_REJECTED,
            });

            return null;
        }

        const proposalOwnerData = await userDb.get(proposal.data.args.proposerId, true)

        const governance = await governanceDb.get({ commonId }, true)
        const proposalFundsRecipient = proposal.data.args.otherMemberId ? (await userDb.get(proposal.data.args.otherMemberId, true)) : proposalOwnerData

        const highestCircle = getHighestCircle(governance.circles)

        const highestCircleCommonMembers = (await CommonMembersSubcollection(commonId)
            .where('circleIds', 'array-contains', highestCircle.id).get())
            .docs.map(doc => doc.data().userId)

        const bccRecepients = await getUserEmails(highestCircleCommonMembers, { userIds: [proposalFundsRecipient.uid] })

        return {
            proposalData: proposal,
            proposerData: proposalOwnerData,
            proposalFundsRecipient,
            bccRecepients
        };
    },
    notification: async ({ proposalData }: {
        proposalData: FundsAllocation;
    }) => {
        return {
            title: 'You haven\'t uploaded the invoices!',
            body: `Your funding proposal (${proposalData.data.args.title}) was approved but you still didn't upload any invoices to make the transfer.`,
            image: '',
            path: `${env.endpoints.appDomain}/invoices/submission/${proposalData.id}`,
        };
    },
    email: ({
        proposalData,
        proposalFundsRecipient,
        bccRecepients
    }: {
        proposerData: User;
        proposalFundsRecipient: User;
        proposalData: FundsAllocation;
        bccRecepients: string[]
    }

    ): IDynamicTemplateArgs[] => {

        const emailsToSend: IDynamicTemplateArgs[] = []

        emailsToSend.push({
            dest: proposalFundsRecipient.email || env.mail.sender,
            from: env.mail.payoutEmail,
            bcc: [...bccRecepients, env.mail.sender],
            templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_INVOICES_NOT_UPLOADED_REMINDER_USER_ADMIN_EN,
            dynamicTemplateData: {
                proposerName: getUserFullName(proposalFundsRecipient),
                proposalName: proposalData.data.args.title,
                proposalId: proposalData.id,
                uploadInvoicesPageLink: `${env.endpoints.appDomain}/invoices/submission/${proposalData.id}`,
            }
        })

        return emailsToSend
    }
}