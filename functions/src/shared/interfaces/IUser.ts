import { IBaseEntity } from './IBaseEntity';
import { USER_ROLES } from '../enums/USER_ROLES';

/**
 * The main entity, representing the user
 */

 export interface IUser extends Omit<IBaseEntity, 'id'> {
   uid: string;

   email: string;
   photoURL: string;
   intro: string;
   
   firstName: string;
   lastName: string;
   displayName?: string;

   roles?: USER_ROLES[]
}
