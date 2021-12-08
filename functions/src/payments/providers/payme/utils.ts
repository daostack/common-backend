import { API_KEYS } from '../../../shared/enums/API_KEYS';
import { getSecret } from '../../../settings';

export const getPaymeKey = async (): Promise<string> => await getSecret(API_KEYS.PAYME);

