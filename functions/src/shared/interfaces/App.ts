import { Router } from "express";

export type ExpressAppConfig = {
  unauthenticatedRoutes?: string[];
  router: Router;
};
