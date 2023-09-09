import { create } from "./create";
import { get } from "./get";
import {
  updateGovernance,
  updateGovernanceTransactional,
  updateExistingGovernance,
} from "./update";

export const governanceDb = {
  create,
  get,
  update: updateGovernance,
  updateExisting: updateExistingGovernance,
  transactional: {
    update: updateGovernanceTransactional,
  },
};
