import { commonRouter } from "../util";
import { responseExecutor } from "../util/responseExecutor";
import { reportContent } from "./business/reportContent";
import { showContent } from "./business/showContent";
import { hideContent } from "./business/hideContent";
import { NextFunction, Request, Response } from "express";
import { ExpressAppConfig } from "../shared/interfaces";

const router = commonRouter();

router.post(
  "/report",
  async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
      async () => {
        return await reportContent({
          ...req.body,
          userId: req.user?.uid,
        });
      },
      {
        req,
        res,
        next,
        successMessage: "Your report was accepted",
      }
    );
  }
);

router.post(
  "/hide",
  async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
      async () => {
        return await hideContent(
          {
            ...req.body,
          },
          req.user.uid
        );
      },
      {
        req,
        res,
        next,
        successMessage: `Your ${req.body.type} was successfully hidden`,
      }
    );
  }
);

router.post(
  "/show",
  async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
      async () => {
        return await showContent(
          {
            ...req.body,
          },
          req.user.uid
        );
      },
      {
        req,
        res,
        next,
        successMessage: "Content is now visible",
      }
    );
  }
);

export const moderationAppConfig: ExpressAppConfig = {
  unauthenticatedRoutes: ["/report"],
  router,
};
