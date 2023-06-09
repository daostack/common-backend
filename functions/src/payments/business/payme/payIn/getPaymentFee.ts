import { getSellerStoreKey, getClientKey } from '../../../providers/payme/utils';
import { paymePayInProvider } from '../../../providers/payme/payIn'

interface Fee {
    error?: string
    fee: number
}

export const getPaymentFee = async (paymeSaleId: string): Promise<Fee> => {

    const data = {
        seller_payme_id: await getSellerStoreKey(),
        payme_client_key: await getClientKey(),
        sale_payme_id: paymeSaleId
    }

    try {
        const { items: [payment] } = await paymePayInProvider.getPaymentFee(data);
        const { sale_fees: { sale_processing_fee_total } } = payment;
        return { fee: sale_processing_fee_total };
    } catch (e) {
        logger.error('Could not get fees!', {
            e,
            paymeSaleId
        });
        return { fee: 0, error: 'Could not get fee!' };
    }
}
