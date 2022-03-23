import { ICommon } from '../../shared/interfaces/commons/ICommon';
import { commonsDb } from '../../commons/db';

// Force updating of updatedAt field of the common specified
export const forceCommonUpdatedAt = async (commonId: string): Promise<Partial<ICommon>> =>
    await commonsDb.update(
        await commonsDb.get(commonId)
    );
