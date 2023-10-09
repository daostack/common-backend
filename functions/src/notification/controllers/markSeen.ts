import { db } from "../../settings";

import { COLLECTIONS } from "../../shared/enums";
import { responseExecutor } from "../../util/responseExecutor";
import { markSeen as markSeenDb } from "../business/markSeen";
import { Notification } from "../../shared/interfaces";
import { CommonError, UnauthorizedError } from "../../util/errors";
import { NextFunction, Request, Response } from "express";

export const markSeen = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      if (!req.body?.id) {
        throw new CommonError("Must specify id", {
          userId: req.user.uid,
          notificationId: req.body.id,
        });
      }

      const notification = (
        await db.collection(COLLECTIONS.Notification).doc(req.body.id).get()
      ).data() as Notification;
      if (!notification) {
        throw new CommonError("Notification not found", {
          userId: req.user.uid,
          notificationId: req.body.id,
        });
      }

      if (
        !notification.userFilter ||
        !notification.userFilter.includes(req.user.uid)
      ) {
        throw new CommonError("Notification does not belong to you", {
          userId: req.user.uid,
          notificationId: req.body.id,
        });
      }

      if (
        notification.seen &&
        Array.isArray(notification.seen) &&
        notification.seen.includes(req.user.uid)
      ) {
        throw new CommonError(
          "You've already marked this notification as seen",
          {
            userId: req.user.uid,
            notificationId: req.body.id,
          }
        );
      }

      return await markSeenDb(req.body.id, notification, req.user.uid);
    },
    {
      req,
      res,
      next,
      successMessage: "The notification has been marked as seen.",
    }
  );
};
