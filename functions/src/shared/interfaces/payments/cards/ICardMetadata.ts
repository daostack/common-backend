
export interface ICardMetadata {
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

    expiration: string;
}
