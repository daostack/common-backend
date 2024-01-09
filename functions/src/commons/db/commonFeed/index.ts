import { add } from "./add";
import { getByObjectId, get, unsafe_getByObjectId } from "./get";
import { update, updateByObjectId } from "./update";
import {
  deleteCommonFeedObject,
  deleteCommonFeedObjectDocument,
} from "./delete";

export const commonFeedDb = {
  add,
  get,
  getByObjectId,
  unsafe_getByObjectId,
  update,
  updateByObjectId,
  delete: deleteCommonFeedObject,
  deleteDocument: deleteCommonFeedObjectDocument,
};
