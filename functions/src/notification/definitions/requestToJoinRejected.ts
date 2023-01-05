import { commonsDb } from "../../commons/db/common";
import { proposalsDb } from "../../proposals/db/proposals";
import { Common } from "../../shared/interfaces/commons/Common";


export const requestToJoinRejected = {
    data: async (objectId: string) => {
        const proposalData = (await proposalsDb.get(objectId, true));
        return {
            commonData: (await commonsDb.get(proposalData.data.args.commonId, true))
        };
    },
    notification: async ({ commonData }: {
        commonData: Common;
    }): Promise<Record<string, string>> => {
        return {
            title: `Bad news, your request to join "${commonData.name}" was rejected.`,
            body: `Don't give up, there are plenty of other Commons you can join.`,
            image: commonData.image || '',
            path: `CommonProfile/${commonData.id}`
        };
    }
}