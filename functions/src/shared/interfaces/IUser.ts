import { IBaseEntity } from './IBaseEntity';
import { ILegalDocInfo } from './payments/ILegalDocInfo';

/**
 * The main entity, representing the user
 */
export interface IUser extends IBaseEntity {
   uid: string;

   email: string;
   photoURL: string;

   firstName: string;
   lastName: string;
   displayName: string;

   legalDocs?: ILegalDocInfo[];
}
