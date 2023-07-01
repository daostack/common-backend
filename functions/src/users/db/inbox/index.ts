import { add, addTransactional } from "./add";
import { get } from "./get";
import { update } from "./update";
import { deleteInboxItem } from "./delete";

export const inboxItemDb = {
  add,
  get,
  update,
  delete: deleteInboxItem,
  transactional: {
    add: addTransactional,
  },
};
