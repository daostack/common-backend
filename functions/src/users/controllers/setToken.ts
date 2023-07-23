import { responseExecutor } from "../../util/responseExecutor";
import { NextFunction, Request, Response } from "express";
import { UnauthorizedError } from "../../util";
import { object, string } from "yup";
import { getAuth } from "firebase-admin/auth";
import { userDb } from "../db";

export const setToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      const validatedData = await object()
        .shape({
          userId: string().required(),
          token: string().required(),
          platform: string().oneOf(["mobile", "web"]).required(),
        })
        .validate({ token: req?.body?.token, userId: req?.user.uid });

      try {
        const { uid } = await getAuth().verifyIdToken(
          validatedData.token,
          true
        );

        if (validatedData.userId !== req.user?.uid || uid !== req.user?.uid) {
          throw new UnauthorizedError();
        }

        const update = {
          token: {
            ...(validatedData.platform === "mobile" && {
              mobile: validatedData.token,
            }),
            ...(validatedData.platform === "web" && {
              web: validatedData.token,
            }),
          },
        };

        await userDb.update(validatedData.userId, update);
      } catch (error) {
        logger.error(error);
        throw new UnauthorizedError();
      }
    },
    {
      req,
      res,
      next,
      successMessage: "Token updated",
    }
  );
};
