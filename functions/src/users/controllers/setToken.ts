import { responseExecutor } from "../../util/responseExecutor";
import { NextFunction, Request, Response } from "express";
import { CommonError, UnauthorizedError } from "../../util";
import { object, string } from "yup";
import { config } from "firebase-functions";
import { userDb } from "../db";
import { isNil } from "lodash";
import { OAuth2Client } from "google-auth-library";

export const setToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      const currentUser = await userDb.get(req.user.uid, true);

      if (!isNil(currentUser?.refreshToken)) {
        throw new CommonError("Use refresh");
      }

      const validatedData = await object()
        .shape({
          userId: string().required(),
          token: string().required(),
          authCode: string().required(),
        })
        .validate({
          token: req?.body?.token,
          authCode: req?.body?.authCode,
          userId: req?.user.uid,
        });

      try {
        const oAuth2Client = new OAuth2Client(
          config().google.clientid,
          config().google.clientsecret
        );

        await oAuth2Client.verifyIdToken({
          idToken: validatedData.token,
        });

        const { tokens } = await oAuth2Client.getToken(validatedData.authCode);

        if (isNil(tokens.refresh_token)) {
          throw new CommonError("refresh_token not found");
        }

        await userDb.update(validatedData.userId, {
          refreshToken: tokens.refresh_token,
        });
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
