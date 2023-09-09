import { create } from "./create";
import { get } from "./get";
import { updateExistingGovernance } from "./update";

export const governanceDb = {
  create,
  get,
  update: updateExistingGovernance,
};
