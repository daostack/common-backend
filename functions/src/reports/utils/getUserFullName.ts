import { User } from '../../shared/interfaces';

export const getUserFullName = (userData: User): string =>
    userData
        ? (!userData.firstName && !userData.lastName)
            ? 'Common member'
            : `${userData.firstName || ''} ${userData.lastName || ''}`
        : '';
