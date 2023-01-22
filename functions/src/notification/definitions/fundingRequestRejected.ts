import { commonsDb } from "../../commons/db/common";
import { proposalsDb } from "../../proposals/db/proposals";
import { EVENT_TYPES } from "../../shared/enums/EVENT_TYPES";
import { Common } from "../../shared/interfaces/commons/Common";
import { FundsAllocation } from "../../shared/interfaces/governance/proposals/FundsAllocation";
import { userDb } from "../../users/db";


export const fundingRequestRejected = {
    data: async (objectId: string) => {
        const proposalData = (await proposalsDb.get(objectId, true)) as FundsAllocation;

        return {
            proposalData,
            commonData: (await commonsDb.get(proposalData.data.args.commonId, true)),
            proposerData: (await userDb.get(proposalData.data.args.proposerId, true)),
        };
    },
    notification: async ({ proposalData, commonData }: {
        proposalData: FundsAllocation;
        commonData: Common
    }) => {
        return {
            title: 'New mention',
            body: 'Your proposal was rejected!',
            image: commonData.image || '',
            path: `Explore/${commonData.id}/${proposalData.id}`,
            type: EVENT_TYPES.FUNDING_REQUEST_REJECTED
        };
    },
}