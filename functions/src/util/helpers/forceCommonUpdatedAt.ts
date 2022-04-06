import { Common } from '../../shared/interfaces/commons/Common';
import { commonsDb } from '../../commons/db';

// Force updating of updatedAt field of the common specified
export const forceCommonUpdatedAt = async (commonId: string): Promise<Partial<Common>> =>
    await commonsDb.update(
        await commonsDb.get(commonId)
    );
