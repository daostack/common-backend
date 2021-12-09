import { CardCvvCheck } from '../types/CardCvvCheck';

/**
 * The latest got verification state of the card from Circle
 */
export interface ICardVerification {
    /**
     * The current cvv check status of the card
     */
    cvv: CardCvvCheck;
}
