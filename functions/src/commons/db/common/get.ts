import { CommonsCollection } from './CommonsCollection';
import { ArgumentError, NotFoundError } from '../../../util/errors';
import { Transaction } from 'firebase-admin/firestore';
import { Common } from '../../../shared/interfaces/commons/Common';
import { DbOperationConfig, getOperation } from '../../../util/db/operations';


async function get(commonId: string, throws: true, config?: DbOperationConfig): Promise<Common | never>;
async function get(commonId: string, throws: false, config?: DbOperationConfig): Promise<Common | undefined>;
async function get(commonId: string, throws: boolean, config?: DbOperationConfig) {
    if (!commonId) throw new ArgumentError('commonId', commonId);

    const common = await getOperation(config, CommonsCollection.doc(commonId))

    if (throws === true) {
        if (common.exists) return common.data() as Common
        else throw new NotFoundError(commonId, 'common');
    };

    return common?.data();
}

async function getSubcommonByCircleId(parentCommonId: string, circleId: string, throws: true): Promise<Common | never>;
async function getSubcommonByCircleId(parentCommonId: string, circleId: string, throws: false): Promise<Common | undefined>;
async function getSubcommonByCircleId(parentCommonId: string, circleId: string, throws: boolean) {
    if (!parentCommonId) throw new ArgumentError('parentCommonId', parentCommonId);
    if (!circleId) throw new ArgumentError('circleId', circleId);

    const common = await CommonsCollection
        .where("directParent.commonId", "==", parentCommonId)
        .where("directParent.circleId", "==", circleId)
        .get();

    if (throws === true) {
        if (common.docs) return common.docs[0].data() as Common
        else throw new NotFoundError('Subcommon by circleId', circleId);
    };

    return common.docs[0]?.data();
}


interface GetCommonTransactional {
    transaction: Transaction,
    commonId: string
}

async function getCommonTransactional(payload: GetCommonTransactional, throws: true): Promise<Common | never>;
async function getCommonTransactional(payload: GetCommonTransactional, throws: false): Promise<Common | undefined>;
async function getCommonTransactional(payload: GetCommonTransactional, throws: boolean) {

    const { transaction, commonId } = payload;

    if (!commonId) throw new ArgumentError('commonId', commonId);

    const common = await transaction.get(CommonsCollection.doc(commonId))

    if (throws === true) {
        if (common.exists) return common.data() as Common
        else throw new NotFoundError(commonId, 'common');
    };

    return common?.data();
}

export { get, getCommonTransactional, getSubcommonByCircleId };
