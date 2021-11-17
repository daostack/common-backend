import { ICommonEntity } from '@common/types';
import { commonDb } from '../../common/database';

// Force updating of updatedAt field of the common specified
export const forceCommonUpdatedAt = async (commonId: string): Promise<Partial<ICommonEntity>> =>
    await commonDb.update(
        await commonDb.get(commonId)
    );
