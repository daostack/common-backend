import { add } from "./add";
import { get, getByObjectId } from "./get";
import { update } from "./update";
import {
  deleteFeedItemFollow,
  deleteFeedItemFollowByObjectId,
  deleteFeedItemFollowDocument,
} from "./delete";

export const feedItemFollowsDb = {
  add,
  get,
  getByObjectId,
  update,
  delete: deleteFeedItemFollow,
  deleteByObjectId: deleteFeedItemFollowByObjectId,
  deleteByDocument: deleteFeedItemFollowDocument,
};
