import { env } from "../shared/configs";
import {
  CommonError,
  UnauthorizedError,
  authenticate,
  commonRouter,
  responseExecutor,
} from "../util";
import { ENVIRONMENTS } from "../shared/enums";
import { helper } from "./helper";
import { addCommonUsers } from "./addCommonUsers";
import { ExpressAppConfig } from "../shared/interfaces";
import ogs from "open-graph-scraper";

const metadataRouter = commonRouter();

metadataRouter.get("/app", (_req, res) => {
  res.status(200).send({
    currentVersion: env.metadata.app.currentVersion || "0.1", // Add really small version if something goes bad so the app does not lock out users
    oldestSupportedVersion: env.metadata.app.currentVersion || "0.1",
  });
});

metadataRouter.get("/headers", async (req, res) => {
  res.send(req.ipAddress);
});

// Authenticated routes
metadataRouter.use(authenticate);

metadataRouter.get(
  "/og-link",
  async (req, res, next) =>
    await responseExecutor(
      async () => {
        if (!req.user) throw new UnauthorizedError();
        const url = req.query.url as string;
        if (!url) {
          throw new CommonError("URL is required");
        }
        try {
          const { result } = await ogs({ url });
          return {
            title: result.ogTitle,
            description: result.ogDescription,
            image: result.ogImage?.[0],
            url,
          };
        } catch (error) {
          logger.error("Failed to fetch link preview", error);
          throw new CommonError("Failed to fetch link preview");
        }
      },
      {
        req,
        res,
        next,
        successMessage: "",
      }
    )
);

if (
  env.environment === ENVIRONMENTS.DEV ||
  ENVIRONMENTS.LOCAL ||
  ENVIRONMENTS.STAGING
) {
  metadataRouter.post("/helper", helper);
  metadataRouter.post("/add-common-users", addCommonUsers);
}

export const metadataAppConfig: ExpressAppConfig = {
  router: metadataRouter,
};
