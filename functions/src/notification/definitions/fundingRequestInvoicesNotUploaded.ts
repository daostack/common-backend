import { removeReserveAddBalance } from "../../commons/business/balance/removeReserveAddBalance";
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
import { CommonError } from "../../util/errors";


export const fundingRequestInvoicesNotUploaded = {
    data: async (objectId: string) => {

        const { data: { tracker: { invoicesNotUploadedNotificationsCounter }, args: { proposerId } } } =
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


        return {
            proposalData: proposal,
            proposerData: proposalOwnerData,
            proposalFundsRecipient: proposal.data.args.otherMemberId ? (await userDb.get(proposal.data.args.otherMemberId, true)) : proposalOwnerData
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
    email: (
        eventNotifyData:
            {
                proposerData: User;
                proposalFundsRecipient: User;
                proposalData: FundsAllocation;
            }
            | null
    ): IDynamicTemplateArgs[] => {
        if (!eventNotifyData) throw new CommonError("eventNotifyData is undefined", { eventNotifyData });

        const { proposalData, proposalFundsRecipient } = eventNotifyData;

        const emailsToSend = []

        if (proposalFundsRecipient.email) emailsToSend.push({
            dest: proposalFundsRecipient.email,
            from: env.mail.payoutEmail,
            bcc: [env.mail.adminMail],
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