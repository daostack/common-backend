import { coverageMiddleware } from "./coverageMiddleware";

export async function runTriggerMiddlewares<T>(
  fn: (...args: any[]) => Promise<T>
): Promise<T> {
  if (process.env.V8_COVERAGE) {
    return coverageMiddleware(fn);
  }
  return fn();
}
