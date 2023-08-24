import { add } from "./add";
import { get } from "./get";
import { update, transactionalUpdate } from "./update";
import { deleteFeedObjectUserUnique } from "./delete";

export const commonFeedObjectUserUniqueDb = {
  add,
  get,
  update,
  delete: deleteFeedObjectUserUnique,
  transactional: {
    update: transactionalUpdate,
  },
};
