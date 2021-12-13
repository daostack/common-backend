import crypto from 'crypto';
import { API_KEYS } from '../../../shared/enums/API_KEYS';
import { getSecret } from '../../../settings';

export const getSellerStoreKey = async (): Promise<string> => await getSecret(API_KEYS.STORE_KEY);

const getClientSecret = async (): Promise<string> => await getSecret(API_KEYS.PAYME_CLIENT_SECRET);

const getClientKey = async (): Promise<string> => await getSecret(API_KEYS.PAYME_CLIENT_KEY);

export const md5Verification = async (signature: string, transaction_id: string, sale_id: string): Promise<boolean> => {
    const str = `${await getClientKey()} . ${await getClientSecret()} . ${transaction_id} . ${sale_id}`;

    const localSignature = crypto.createHash('md5').update(str).digest("hex");

    return localSignature === signature;
}
