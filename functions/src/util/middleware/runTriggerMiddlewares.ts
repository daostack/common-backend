import { getAppContext, runWithAppContext } from "../appContext";
import { coverageMiddleware } from "./coverageMiddleware";

export async function runTriggerMiddlewares<T>(
  fn: (...args: any[]) => Promise<T>
): Promise<T> {
  const newFn = async (...args: any[]) => {
    const ctx = getAppContext();
    try {
      const result = await fn(...args);
      return result;
    } finally {
      await ctx.queuesManager.close();
    }
  };

  if (process.env.V8_COVERAGE) {
    return coverageMiddleware(() => runWithAppContext(newFn));
  }
  return runWithAppContext(newFn);
}
