/* eslint-disable no-debugger */
import { C8CoverageProvider } from "@vitest/coverage-c8/dist/provider";
import type {
  CoverageProvider,
  CoverageProviderModule,
  ReportContext,
} from "vitest";
import fs from "fs";
import path from "path";
import { COVERAGE_CACHE_DIR, resetCoverageCacheFolder } from "../util/coverage";

class CustomCoverageProvider extends C8CoverageProvider {
  async reportCoverage(context: ReportContext) {
    try {
      const files = await fs.promises.readdir(COVERAGE_CACHE_DIR);
      const jsonFiles = files.filter((file) => path.extname(file) === ".json");
  
      await Promise.allSettled(
        jsonFiles.map(async (file) => {
          const filePath = path.join(COVERAGE_CACHE_DIR, file);
          const fileContent = await fs.promises.readFile(filePath, "utf-8");
          const result = JSON.parse(fileContent);
          this.coverages.push({ result });
        })
      );

      await resetCoverageCacheFolder();
    } catch (err) {
      if (!(err instanceof Error && 'code' in err && err.code === 'ENOENT')) {
        throw err;
      }
    }

    super.reportCoverage(context);
  }
}

const CustomCoverageProviderModule: CoverageProviderModule = {
  getProvider(): CoverageProvider {
    return new CustomCoverageProvider();
  },
};

export default CustomCoverageProviderModule;
