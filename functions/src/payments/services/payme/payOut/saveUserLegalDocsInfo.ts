import { SaveUserLegalDocsInfoPayload } from '../../../../shared/types/SaveUserLegalDocsInfoPayload';
import { userDb } from '../../../../users/database';

export const saveUserLegalDocsInfo = async (payload: SaveUserLegalDocsInfoPayload) => {
    const userDoc = {
        id: payload.userID,
        legalDocsInfo: payload.legalDocsInfo,
    };

    return await userDb.update(userDoc);
};
