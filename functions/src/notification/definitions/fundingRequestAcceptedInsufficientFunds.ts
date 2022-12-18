import { commonsDb } from "../../commons/db";
import { proposalsDb } from "../../proposals/db/proposals";
import { env } from "../../shared/configs/env";
import { LocaleString, CURRENCIES } from "../../shared/enums/CURRENCIES";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums/EMAIL_TEMPLATES";
import { User, IDynamicTemplateArgs } from "../../shared/interfaces";
import { Common } from "../../shared/interfaces/commons/Common";
import { FundsAllocation } from "../../shared/interfaces/governance/proposals/FundsAllocation";
import { userDb } from "../../users/db";
import { testFlag } from "../utils/testFlag";


export const fundingRequestAcceptedInsufficientFunds = {
    data: async (objectId: string): Promise<any> => {
        const proposal = await proposalsDb.get(objectId, true);
        const common = await commonsDb.get(proposal.data.args.commonId, true);
        const user = (await userDb.get(proposal.data.args.proposerId, true));

        return {
            user,
            common,
            proposal
        };
    },
    email: ({ user, proposal, common }: {
        user: User;
        proposal: FundsAllocation;
        common: Common;
    }): IDynamicTemplateArgs[] => {
        const emailsToSend = []

        if (user.email) emailsToSend.push({
            dest: user.email,
            templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_ACCEPTED_INSUFFICIENT_FUNDS_USER_EN,
            dynamicTemplateData: {
                testFlag: testFlag(),
                firstName: user.firstName,
                commonName: common.name,
                proposalName: proposal.data.args.title,
                amountRequested: (proposal.data.args.amount.amount / 100)
                    .toLocaleString(LocaleString.il, { style: 'currency', currency: CURRENCIES.ILS }),
                commonBalance: (common.balance.amount / 100)
                    .toLocaleString(LocaleString.il, { style: 'currency', currency: CURRENCIES.ILS }),
                fromEmail: env.mail.sender,
            }
        })

        return emailsToSend
    }
}