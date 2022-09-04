import { BaseEntity } from './BaseEntity';
import { USER_ROLES } from '../enums/USER_ROLES';

/**
 * The main entity, representing the user
 */

export interface IUser extends Omit<BaseEntity, 'id'> {
  uid: string;

  email: string;
  photoURL: string;
  intro: string;

  firstName: string;
  lastName: string;
  displayName?: string;

  tokens: string[];

  roles?: USER_ROLES[]
}
