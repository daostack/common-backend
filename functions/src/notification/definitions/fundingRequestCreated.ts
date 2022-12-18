import { commonsDb } from "../../commons/db";
import { proposalsDb } from "../../proposals/db/proposals";
import { getUserFullName } from "../../reports/utils/getUserFullName";
import { CurrencySymbols } from "../../shared/enums/CURRENCIES";
import { User } from "../../shared/interfaces";
import { Common } from "../../shared/interfaces/commons/Common";
import { FundsAllocation } from "../../shared/interfaces/governance/proposals/FundsAllocation";
import { userDb } from "../../users/db";

export const fundingRequestCreated = {
    data: async (objectId: string) => {
        const proposalData = (await proposalsDb.get(objectId, true)) as FundsAllocation;
        return {
            proposalData,
            commonData: (await commonsDb.get(proposalData.data.args.commonId, true)),
            userData: (await userDb.get(proposalData.data.args.proposerId, true))
        };
    },
    notification: async ({ proposalData, commonData, userData }: {
        proposalData: FundsAllocation;
        commonData: Common;
        userData: User;
    }) => {
        return {
            title: 'A new funding proposal in your Common!',
            body: `Your fellow member ${getUserFullName(userData)} is asking for ${CurrencySymbols.SHEKEL}${proposalData.data.args.amount.amount / 100} for their proposal in "${commonData.name}". See the proposal and vote.`,
            image: commonData.image || '',
            path: `ProposalScreen/${commonData.id}/${proposalData.id}`
        };
    }

}