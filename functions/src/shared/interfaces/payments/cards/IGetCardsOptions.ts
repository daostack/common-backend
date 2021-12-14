import { ICard } from "./ICard";

export interface IGetCardsOptions {
    /**
     * Find all cards by user
     */
    ownerId?: string;
  
    /**
     * Find all documents for one card
     * by card ID
     */
    cardId?: string;

    /**
     *  Find all documents for a given 
     *  payment provider
     */
    provider?: string;
  
    sort?: {
      /**
       * Order the result set by this field
       * in descending order
       */
      orderByDesc?: keyof ICard;
  
      /**
       * Order the results set by this field
       * in ascending order
       */
      orderByAsc?: keyof ICard;
  
      /**
       * The maximum number of records that can
       * be returned
       */
      limit?: number;
    }
  }