import { ArgumentError, CommonError } from "../../util/errors";
import { GovernanceCollection } from './GovernanceCollection';
import { Governance } from "../../shared/interfaces/governance/Governance";
import { Transaction } from 'firebase-admin/firestore';
import { DbOperationConfig, getOperation } from "../../util/db/operations";
import { CommonsCollection } from "../../commons/db/common/CommonsCollection";


interface Query {
    governanceId?: string
    commonId?: string
}


async function get(payload: Query, throws: true, config?: DbOperationConfig): Promise<Governance | never>;
async function get(payload: Query, throws: false, config?: DbOperationConfig): Promise<Governance | undefined>;
async function get(payload: Query, throws: boolean, config?: DbOperationConfig) {

    const { governanceId: _governanceId, commonId } = payload;

    if (!_governanceId && !commonId) throw new ArgumentError("No arguemnts (get governance)");

    const governanceId = await (async (): Promise<string> => {
        if (_governanceId) {
            return _governanceId;
        }

        if (!commonId) throw new CommonError('commonId not defined');

        const common = await getOperation(config, CommonsCollection.doc(commonId));
        const data = common.data();

        if (!data) throw new CommonError('data not defined');
        if (!data.governanceId) throw new CommonError('governanceId null or undefined');

        return data.governanceId;
    })()
    
    const governance = (await getOperation(config, GovernanceCollection.doc(governanceId)))?.data()
    

    if (throws === true) {
        if (governance) return governance as Governance
        else throw new CommonError('Governance not found', payload);
    };

    return governance;
}


interface TransactionalQuery extends Query {
    transaction: Transaction
}

async function getGovernanceTransactional(payload: TransactionalQuery, throws: true): Promise<Governance | never>;
async function getGovernanceTransactional(payload: TransactionalQuery, throws: false): Promise<Governance | undefined>;
async function getGovernanceTransactional(payload: TransactionalQuery, throws: boolean) {

    const { governanceId, commonId, transaction } = payload;

    if (!governanceId && !commonId || !transaction) throw new ArgumentError("No arguemnts (get governance transactional)");

    let governance;

    if (governanceId) governance = (await transaction.get(GovernanceCollection.doc(governanceId)))?.data()
    else governance = (await transaction.get(GovernanceCollection.where('commonId', '==', commonId))).docs[0]?.data()


    if (throws === true) {
        if (governance) return governance as Governance
        else throw new CommonError('Governance not found', payload);
    };

    return governance;
}

export { get, getGovernanceTransactional }