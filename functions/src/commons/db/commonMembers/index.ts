import {
  getCommonMemberTransactional,
  getCommonMembersTransactional,
  get,
  getMany,
} from "./get";
import { updateCommonMemberTransactional, update } from "./update";
import { deleteCommonMember, deleteCommonMemberTransactional } from "./delete";
import { add } from "./add";

export const CommonMembersSubcollectionDb = {
  add,
  get,
  getMany,
  update,
  delete: deleteCommonMember,
  transactional: {
    get: getCommonMemberTransactional,
    getMany: getCommonMembersTransactional,
    update: updateCommonMemberTransactional,
    delete: deleteCommonMemberTransactional,
  },
};
