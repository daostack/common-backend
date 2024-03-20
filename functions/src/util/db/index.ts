import { get, add, update, del } from "./baseDbFactory";
export * from "./eventDbService";
export * from "./genericWhere";
export * from "./operations";
export * from "./createBatches";
export * from "./createDeleteBatches";
export * from "./transactionManager";
export const DbFactory = {
  get,
  add,
  update,
  del,
};
