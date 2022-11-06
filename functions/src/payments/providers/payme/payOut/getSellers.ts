import { axios } from '../../../../util/axios';
import { externalRequestExecutor } from '../../../../util';
import { ERROR_CODES } from '../../../../shared/enums/ERROR_CODES';
import { paymeApi } from '../../../../settings';
import { CURRENCIES } from '../../../../shared/enums/CURRENCIES';
import { getClientKey } from '../utils'

interface IPaymeRawSeller {
    seller_payme_id: string,
    seller_id: string,
    seller_created: Date,
    seller_active: boolean,
    seller_approved: boolean,
    seller_approved_date: Date,
    seller_currencies: CURRENCIES[],
    seller_wallets: {
        [key in CURRENCIES]: {
            wallet_currency: CURRENCIES,
            wallet_total: number,
            wallet_releasable: number
        }
    },
    seller_personal_details: {
        seller_first_name: string,
        seller_last_name: string,
        seller_social_id: string,
        seller_birthdate: string,
        seller_gender: string,
        seller_email: string,
        seller_phone: string
    },
}

interface IGetSellers {
    seller_payme_id: string[]
}

interface IGetSellersResponse {
    "items_count": number,
    "items": IPaymeRawSeller[],
    "status_code": number
}

/**
 * 
 * @param body 
 * @returns 
 */
export const getSellers = async (body: IGetSellers): Promise<IGetSellersResponse> => {
    const { data } = await externalRequestExecutor(
        async () => {
            const options = {
                headers: {
                    'Content-type': 'application/json'
                },
                ...body,
                payme_client_key: await getClientKey()
            };

            return await axios.post(`${paymeApi}/get-sellers`, options)
        },
        {
            errorCode: ERROR_CODES.PayMeError,
            userMessage:
                'Call failed. Please try again later and if the issue persist contact us.'
        }
    );

    return data;
}
