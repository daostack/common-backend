import {
  getCommonMemberTransactional,
  getCommonMembersTransactional,
  get,
  getMany,
} from "./get";
import { updateCommonMemberTransactional, update } from "./update";
import { deleteCommonMember } from "./delete";
import { add, addCommonMemberTransactional } from "./add";

export const CommonMembersSubcollectionDb = {
  add,
  get,
  getMany,
  update,
  delete: deleteCommonMember,
  transactional: {
    get: getCommonMemberTransactional,
    add: addCommonMemberTransactional,
    getMany: getCommonMembersTransactional,
    update: updateCommonMemberTransactional,
  },
};
