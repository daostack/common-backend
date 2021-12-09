import { IBaseEntity } from './IBaseEntity';
import { ICardMetadata } from './ICardMetadata';
import { ICardVerification } from './ICardVerification';

export interface ICard extends IBaseEntity {
    /**
     * This is the ID of the card for circle. When creating
     * charge request we should pass this ID to them
     */
    circleCardId: string;
  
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
    verification: ICardVerification;
}
