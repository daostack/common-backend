import { ICommon } from '../../shared/interfaces/ICommon';
import { commonDb } from '../../common/database';

// Force updating of updatedAt field of the common specified
export const forceCommonUpdatedAt = async (commonId: string): Promise<Partial<ICommon>> =>
    await commonDb.update(
        await commonDb.get(commonId)
    );
