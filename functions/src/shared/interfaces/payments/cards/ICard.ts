import { IBaseEntity } from '../../IBaseEntity';
import { ICardMetadata } from './ICardMetadata';

export interface ICard extends IBaseEntity {
    /**
     * This is the token of the card. When creating
     * charge request we should pass this token to the provider
     */
    token: string;

    /**
     * The payment provider we'll use to charge the card
     */
    provider: string;

    /**
     * This is the ID of the user, who created the card
     */
    ownerId: string;

    /**
     * This is the full name of the car owner.
     */
    fullName: string;

    /**
     * Some metadata, useful for the UI
     */
    metadata: ICardMetadata;
}
