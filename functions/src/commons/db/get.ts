import { CommonsCollection } from './CommonsCollection';
import { ArgumentError, NotFoundError } from '../../util/errors';
import { Transaction } from 'firebase-admin/firestore';
import { Common } from '../../shared/interfaces/commons/Common';


async function get(commonId: string, throws: true): Promise<Common | never>;
async function get(commonId: string, throws: false): Promise<Common | undefined>;
async function get(commonId: string, throws: boolean) {
    if (!commonId) throw new ArgumentError('commonId', commonId);

    const common = await CommonsCollection
        .doc(commonId)
        .get();

    if (throws === true) {
        if (common.exists) return common.data() as Common
        else throw new NotFoundError(commonId, 'common');
    };

    return common?.data();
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

export { get, getCommonTransactional };
