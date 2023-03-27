import { ArgumentError, CommonError } from "../../util/errors";
import { GovernanceCollection } from './GovernanceCollection';
import { Governance } from "../../shared/interfaces/governance/Governance";
import { TransactionManager } from "../../util/dbutils/TransactionManager";
import { commonsDb } from "../../commons/db/common";


interface Query {
    governanceId?: string
    commonId?: string
}


async function get(payload: Query, throws: true, manager?: TransactionManager): Promise<Governance | never>;
async function get(payload: Query, throws: false, manager?: TransactionManager): Promise<Governance | undefined>;
async function get(payload: Query, throws: boolean, manager?: TransactionManager) {

    const { governanceId, commonId } = payload;

    if (!governanceId && !commonId) throw new ArgumentError("No arguemnts (get governance)");

    let governance;

    if (governanceId) governance = manager ? 
        (await manager.get(GovernanceCollection.doc(governanceId)))?.data() : 
        (await GovernanceCollection.doc(governanceId).get())?.data()
    else governance = await (async () => {
        if (manager) {
            /** queries don't work with the manager, so we better manually read the common and the governanceId */ 
            if (!commonId) throw new Error('CommonId must be defined if governanceId is not');
            const { governanceId } = await commonsDb.get(commonId, true, manager);
            if (governanceId === null) throw new Error('GovernanceId is null');            
            return (await manager.get(GovernanceCollection.doc(governanceId)))?.data()
        } 
            
        return (await GovernanceCollection.where('commonId', '==', commonId).get()).docs[0]?.data()
    })();

    if (throws === true) {
        if (governance) return governance as Governance
        else throw new CommonError('Governance not found', payload);
    };

    return governance;
}

export { get }