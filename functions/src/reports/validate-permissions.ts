import {AuthData} from 'firebase-functions/lib/common/providers/https';
import {PERMISSION} from '../permissions/constants';
import {valueOf} from '../util/types';
import {ICommonEntity} from 'types';
import {CommonError} from '../util/errors';

export const validateUserPermission = (
  common: ICommonEntity,
  auth: AuthData,
  permission: valueOf<typeof PERMISSION>
) => {
  const allowWithLeastPrivilege = (
    permission?: valueOf<typeof PERMISSION>,
    requiredPermission?: valueOf<typeof PERMISSION>
  ) => {
    switch (requiredPermission) {
      case PERMISSION.founder: {
        if (permission && permission === requiredPermission) {
          return true;
        }
        throw new CommonError('Only Founders can make this action');
      }
      case PERMISSION.moderator: {
        if (
          permission &&
          [PERMISSION.founder, PERMISSION.moderator].includes(permission)
        ) {
          return true;
        }
        throw new CommonError(
          'Only Founders and Moderators can make this action'
        );
      }
      case undefined: {
        return true;
      }
    }
  };
  return (
    common &&
    common.members.find(
      (member) =>
        member.userId === auth.uid &&
        allowWithLeastPrivilege(member.permission, permission)
    )!!
  );
};
