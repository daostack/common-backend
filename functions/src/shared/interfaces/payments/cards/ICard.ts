import { IBaseEntity } from '../../IBaseEntity';
import { ICardMetadata } from './ICardMetadata';
import { CARD_CVV_CHECK } from '../../../enums/cards/CARD_CVV_CHECK';

export interface ICard extends IBaseEntity {
    /**
     * This is the ID of the card. When creating
     * charge request we should pass this ID to the provider
     */
    cardId: string;

    /**
     * The payment provider we'll use to charge the card
     */
    provider: string;

    /**
     * This is the ID of the user, who created the card
     */
    ownerId: string;

    /**
     * Some metadata, useful for the UI
     */
    metadata: ICardMetadata;

    /**
     * The current state of all card verifications
     */
    verification: CARD_CVV_CHECK;
}
