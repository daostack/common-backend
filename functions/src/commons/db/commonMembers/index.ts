import { get, getMany } from "./get";
import { update } from "./update";
import { deleteCommonMember } from "./delete";
import { add } from "./add";

export const CommonMembersSubcollectionDb = {
  add,
  get,
  getMany,
  update,
  delete: deleteCommonMember,
};
