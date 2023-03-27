import { commonsDb } from "../../commons/db/common";
import { validatedAnCreateGovernance } from "../../governance/business/validatedAnCreateGovernance";
import { governanceDb } from "../../governance/db";
import { governanceService } from "../../governance/services";
import { CommonMembersSubcollectionDb } from "../../commons/db/commonMembers";
import { db } from "../../settings";
import { COLLECTIONS } from "../../shared/enums/COLLECTIONS";
import { getGovernanceMVPTemplate } from "../../util/templates/governanceMVPTemplate";
import { runWithTransactionManager } from "src/util/dbutils/TransactionManager";


const migration = async (commonId: string) => {
    await runWithTransactionManager(async (_dum, manager) => {
        const common = await commonsDb.get(commonId, true, manager)

        const oldGov = await governanceDb.get({ commonId: common.id }, true, manager)
    
        const unstructuredRules = Object.entries(oldGov.unstructuredRules).map(
            ([_id, { title, definition }]) => {
                return { title, definition }
            }
        )
    
        const newGov = await validatedAnCreateGovernance(common.id, getGovernanceMVPTemplate(), unstructuredRules)
    
        const circleIds = Object.values(newGov.circles).map(circle => circle.id)
    
        await governanceService.create(newGov, manager)
    
        await Promise.all(
            (await CommonMembersSubcollectionDb.getMany({ commonId: common.id }, true, manager)).map(async member => {
                return await CommonMembersSubcollectionDb.update({
                    userId: member.userId,
                    commonId: common.id,
                    update: { circleIds }
                },
                manager)
            })
        )
    
        await db.collection(COLLECTIONS.Governance).doc(oldGov.id).delete()
    }, undefined)
}


(async () => await migration(''))()