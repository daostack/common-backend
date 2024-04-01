import express from "express";

import {
  errorHandling,
  ipMiddleware,
  requestLoggingMiddleware,
  sessions,
  expressCoverageMiddleware,
  userMiddleware,
} from "./middleware";
import { ExpressAppConfig } from "../shared/interfaces";
import { getAppContext, runWithAppContext } from "./appContext";

export const commonRouter = () => {
  const router = express.Router();
  router.use(userMiddleware);
  return router;
};

export const commonApp = (
  routers?: ({
    path: string;
  } & ExpressAppConfig)[]
): express.Application => {
  const app = express();
  app.use(sessions);
  app.use(ipMiddleware);
  app.use(
    express.urlencoded({
      extended: true,
    })
  );

  app.use(requestLoggingMiddleware);

  if (process.env.V8_COVERAGE) {
    app.use(expressCoverageMiddleware);
  }

  app.use((req, res, next) => {
    res.on("finish", async function () {
      const ctx = getAppContext();
      await ctx.queuesManager.close();
    });
    runWithAppContext(next);
  });

  for (const router of routers || []) {
    app.use(router.path, router.router);
  }

  // Add simple health check
  app.get("/health", (_req, res) => {
    const health = {
      message: "OK",
      healthy: true,
      uptime: process.uptime(),
      timestamp: Date.now(),
    };

    try {
      res.status(200).send(health);
    } catch (e) {
      if (e instanceof Error) health.message = e.message;
      health.healthy = false;

      res.status(503).send();
    }
  });

  app.use(errorHandling);

  return app;
};
