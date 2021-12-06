import { ICommonRule } from './ICommonRule';

export interface ICommonUpdate {
    /**
     * The new common with the changes
     */
    changes: {
      name?: string;
      rules?: ICommonRule[];
      image?: string;
  
      metadata: {
        byline?: string;
        description?: string;
      }
    };
  
    /**
     * The id of the common that needs to be changed
     */
    commonId: string;
    /**
     * The userId of the user who is responsible for the change
     */
    userId: string;
}
