
import { add, } from './add';
import { update } from './update';
import { get } from './get';
import { deleteChatMessage } from "./delete";


export const chatMessageDb = {
  add,
  update,
  get,
  delete: deleteChatMessage,
};
