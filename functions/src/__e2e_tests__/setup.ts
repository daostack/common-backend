import "../settings";
import { resetEnvironment } from "./utils/reset";
import { resetCoverageCacheFolder } from "../util/coverage";

export async function setup() {
  if (process.env.V8_COVERAGE) {
    await resetCoverageCacheFolder();
  }
  await resetEnvironment();
}
