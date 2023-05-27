import { RequestHandler } from "express";

export const expressCoverageMiddleware: RequestHandler = (_req, res, next) => {
  res.on("finish", async function () {
    const { getCoverage, saveCoverage } = await import("../coverage");
    const coverage = await getCoverage();
    if (coverage) {
      await saveCoverage(coverage);
    }
  });
  next();
};

export const coverageMiddleware = async <T>(
  fn: (...args: any[]) => Promise<T>
): Promise<T> => {
  const { getCoverage, saveCoverage } = await import("../coverage");
  try {
    const result = await fn();
    return result;
  } finally {
    const coverage = await getCoverage();
    if (coverage) {
      await saveCoverage(coverage);
    }
  }
};
