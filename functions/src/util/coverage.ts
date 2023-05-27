/* eslint-disable @typescript-eslint/ban-ts-comment */
export const COVERAGE_CACHE_DIR = "./coverage_cache";

let session: any;

if (process.env.V8_COVERAGE) {
  // @ts-ignore
  process.setSourceMapsEnabled(true);
  const inspector = require("inspector");
  session = new inspector.Session();
  session.connect();
  session.post("Profiler.enable");
  session.post("Runtime.enable");
  session.post("Profiler.startPreciseCoverage", {
    callCount: true,
    detailed: true,
  });
}

export async function getCoverage() {
  return new Promise((resolve, reject) => {
    if (!session) {
      resolve(undefined);
      return;
    }
    session.post("Profiler.takePreciseCoverage", async (er: any, cov: any) => {
      /* istanbul ignore next - something very strange and bad happened */
      if (er) {
        reject(er);
        return;
      }
      const result = cov.result.filter((obj: any) => {
        if (!/^file:/.test(obj.url)) {
          return false;
        }
        if (obj.url.includes("/node_modules/")) {
          return false;
        }
        return true;
      });
      resolve(result);
    });
  });
}

async function createCoverageCacheFolder() {
  const fs = await import("fs");
  try {
    await fs.promises.access(COVERAGE_CACHE_DIR, fs.constants.F_OK);
  } catch (err) {
    if (err instanceof Error && "code" in err && err.code === "ENOENT") {
      await fs.promises.mkdir(COVERAGE_CACHE_DIR);
    } else {
      throw err;
    }
  }
}

export async function resetCoverageCacheFolder() {
  const fs = await import("fs");
  try {
    await fs.promises.rm(COVERAGE_CACHE_DIR, { recursive: true });
  } catch (err) {
    if (!(err instanceof Error && "code" in err && err.code === "ENOENT")) {
      throw err;
    }
  }
}

export async function saveCoverage(data: any) {
  const [fs, path, uuidV4] = await Promise.all([
    import("fs"),
    import("path"),
    import("uuid").then((mod) => mod.v4),
  ]);
  await createCoverageCacheFolder();
  await fs.promises.writeFile(
    path.join(COVERAGE_CACHE_DIR, `cov_${uuidV4()}.json`),
    JSON.stringify(data)
  );
}
