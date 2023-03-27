import { CommonsCollection } from './CommonsCollection';
import { ArgumentError, NotFoundError } from '../../../util/errors';
import { Common } from '../../../shared/interfaces/commons/Common';
import { TransactionManager } from '../../../util/dbutils/TransactionManager';


async function get(commonId: string, throws: true, manager?: TransactionManager): Promise<Common | never>;
async function get(commonId: string, throws: false, manager?: TransactionManager): Promise<Common | undefined>;
async function get(commonId: string, throws: boolean, manager?: TransactionManager) {
    if (!commonId) throw new ArgumentError('commonId', commonId);

    const common = manager ? 
        await manager.get(CommonsCollection
            .doc(commonId)) : 
        await CommonsCollection
            .doc(commonId)
            .get();

    if (throws === true) {
        if (common.exists) return common.data() as Common
        else throw new NotFoundError(commonId, 'common');
    };

    return common?.data();
}

async function getSubcommonByCircleId(parentCommonId: string, circleId: string, throws: true, manager?: TransactionManager): Promise<Common | never>;
async function getSubcommonByCircleId(parentCommonId: string, circleId: string, throws: false, manager?: TransactionManager): Promise<Common | undefined>;
async function getSubcommonByCircleId(parentCommonId: string, circleId: string, throws: boolean, manager?: TransactionManager) {
    if (!parentCommonId) throw new ArgumentError('parentCommonId', parentCommonId);
    if (!circleId) throw new ArgumentError('circleId', circleId);

    const common = manager ? 
        await manager.query(CommonsCollection
            .where("directParent.commonId", "==", parentCommonId)
            .where("directParent.circleId", "==", circleId))
        : await CommonsCollection
            .where("directParent.commonId", "==", parentCommonId)
            .where("directParent.circleId", "==", circleId)
            .get();

    if (throws === true) {
        if (common.docs) return common.docs[0].data() as Common
        else throw new NotFoundError('Subcommon by circleId', circleId);
    };

    return common.docs[0]?.data();
}

async function getSubcommons(commonId: string, manager?: TransactionManager) {
    const subcommons = manager ? 
        await manager.query(CommonsCollection.where("directParent.commonId", "==", commonId)) : 
        await CommonsCollection.where("directParent.commonId", "==", commonId).get();

    return subcommons.docs.map(doc => doc.data());
}

export { get, getSubcommonByCircleId, getSubcommons };
