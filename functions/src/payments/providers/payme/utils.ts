import crypto from 'crypto';
import { API_KEYS } from '../../../shared/enums/API_KEYS';
import { getSecret } from '../../../settings';
import { ENVIRONMENTS } from '../../../shared/enums/ENVIRONMENTS';

export const getSellerStoreKey = async (): Promise<string> => await getSecret(API_KEYS.STORE_KEY);

export const getTrusteeStoreKey = async (): Promise<string> => await getSecret(API_KEYS.TRUSTEE_STORE_KEY);

const getClientSecret = async (): Promise<string> => await getSecret(API_KEYS.PAYME_CLIENT_SECRET);

export const getClientKey = async (): Promise<string> => await getSecret(API_KEYS.PAYME_CLIENT_KEY);

export const md5Verification = async (signature: string, payme_transaction_id: string, payme_sale_id: string): Promise<boolean> => {
    const str = `${await getClientKey()}${await getClientSecret()}${payme_transaction_id}${payme_sale_id}`;

    const localSignature = crypto.createHash('md5').update(str).digest("hex");

    if (process.env.NODE_ENV === ENVIRONMENTS.LOCAL) return true;

    return localSignature === signature;
}
