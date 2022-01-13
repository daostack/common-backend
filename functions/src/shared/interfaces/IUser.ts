import { IBaseEntity } from './IBaseEntity';

/**
 * The main entity, representing the user
 */
 export interface IUser extends IBaseEntity {
   uid: string;

   email: string;
   photoURL: string;

   firstName: string;
   lastName: string;
   displayName?: string;
}
