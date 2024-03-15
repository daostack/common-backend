import { AsyncLocalStorage } from "node:async_hooks";
import { QueuesManager } from "../queue/queues";

export type AppContext = {
  queuesManager: QueuesManager;
};
export const appContextStorage = new AsyncLocalStorage<AppContext>();

export function runWithAppContext<T>(fn: () => T): T {
  return appContextStorage.run({ queuesManager: new QueuesManager() }, fn);
}

export function getAppContext(): AppContext {
  const ctx = appContextStorage.getStore();
  if (!ctx) {
    throw new Error("App context not found");
  }
  return ctx;
}
