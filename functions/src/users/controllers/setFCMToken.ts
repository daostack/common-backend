import { responseExecutor } from "../../util/responseExecutor";
import { NextFunction, Request, Response } from "express";
import { object, string } from "yup";
import { userDb } from "../db";

export const setFCMToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      const validatedData = await object()
        .shape({
          userId: string().required(),
          fcm: string().required(),
        })
        .validate({
          fcm: req?.body?.token,
          userId: req?.user.uid,
        });

      await userDb.update(validatedData.userId, {
        fcmToken: validatedData.fcm,
      });
    },
    {
      req,
      res,
      next,
      successMessage: "Token set",
    }
  );
};
