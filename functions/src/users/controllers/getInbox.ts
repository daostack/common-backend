import { string, number } from "yup";
import { responseExecutor } from "../../util/responseExecutor";
import { usersService } from "../services";
import { NextFunction, Request, Response } from "express";
import { Timestamp } from "firebase-admin/firestore";
import { ArgumentError, UnauthorizedError } from "../../util/errors";

export const getInbox = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      const startAfter = await string()
        .optional()
        .validate(req.query?.startAfter);
      const searchTerm = await string()
        .optional()
        .validate(req.query?.search);
      const limit = await number()
        .optional()
        .validate(req.query?.limit);
      const unreadFilter = req.query?.unread === "true";

      let startAfterTimestamp;

      if (startAfter) {
        try {
          const date = new Date(startAfter);
          startAfterTimestamp = Timestamp.fromDate(date);
        } catch (err) {
          throw new ArgumentError("startAfter");
        }
      }

      const data = await usersService.getInbox(req.user.uid, {
        startAfter: startAfterTimestamp,
        limit,
        filters: { unread: unreadFilter, searchTerm },
      });

      return { data, status: 200 };
    },
    {
      req,
      res,
      next,
      successMessage: "Ok",
    }
  );
};
