import cors from "cors";
import express from "express";

import {
  authenticate,
  errorHandling,
  ipMiddleware,
  requestLoggingMiddleware,
  routeBasedMiddleware,
  sessions,
  expressCoverageMiddleware,
} from "./middleware";
import { ExpressAppConfig } from "../shared/interfaces";

export const commonRouter = express.Router;

export const commonApp = (
  routers?: ({
    path: string;
  } & ExpressAppConfig)[]
): express.Application => {
  const app = express();

  app.use(sessions);
  app.use(ipMiddleware);

  app.use(express.json());

  app.use(
    express.urlencoded({
      extended: true,
    })
  );

  app.use(requestLoggingMiddleware);

  app.use(
    cors({
      origin: true,
    })
  );

  if (process.env.V8_COVERAGE) {
    app.use(expressCoverageMiddleware);
  }

  const authExcludedRoutes = (routers || [])?.flatMap(
    ({ path, unauthenticatedRoutes }) =>
      (unauthenticatedRoutes || []).map((route) => `${path}${route}`)
  );

  logger.info(`Auth excluded routes`, authExcludedRoutes);
  app.use(
    routeBasedMiddleware(authenticate, {
      exclude: authExcludedRoutes,
    })
  );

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
