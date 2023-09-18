import { add } from "./add";
import { get } from "./get";
import { update } from "./update";
import { deleteInboxDocument, deleteInboxItem } from "./delete";

export const inboxItemDb = {
  add,
  get,
  update,
  delete: deleteInboxItem,
  deleteByDocument: deleteInboxDocument,
};
