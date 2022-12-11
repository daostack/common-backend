import { BaseEntity } from './BaseEntity';
import { USER_ROLES } from '../enums/USER_ROLES';

/**
 * The main entity, representing the user
 */

export interface User extends Omit<BaseEntity, 'id'> {
  uid: string;

  email: string;
  photoURL: string;
  intro: string;

  firstName: string;
  lastName: string;
  displayName?: string;

  tokens: string[];

  deleted?: true;

  roles?: USER_ROLES[],

  phoneNumber?: string;

  country: string;
}
