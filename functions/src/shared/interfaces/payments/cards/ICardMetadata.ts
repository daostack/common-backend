import { IOnlyBillingDetails } from '../billingDetails/IBillingDetails';
/**
 * Unrelated to the payment data, that may be useful for
 * the UI or fraud prevention
 */
export interface ICardMetadata {
    billingDetails: IOnlyBillingDetails;
  
    /**
     * The network of the card.
     * better create enums
     */
    network: 'VISA' | 'MASTERCARD' | string;
  
    /**
     * The last 4 digits of the card. Useful for
     * card identification by the user
     */
    digits: string;
}
