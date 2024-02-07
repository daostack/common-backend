import { string } from "yup";
import { responseExecutor } from "../../util/responseExecutor";
import { NextFunction, Request, Response } from "express";
import axios from "axios";
import { getSecret } from "../../settings";
import { UnauthorizedError } from "../../util";
import { getAuth } from "firebase-admin/auth";

export const refreshCustomToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      const googleClientId = await getSecret("GOOGLE_SIGNIN_CLIENT_ID");
      const googleClientSecret = await getSecret("GOOGLE_SIGNIN_CLIENT_SECRET");
      const refreshToken = await string().validate(req.body.refreshToken);
      try {
        const refreshResponse = await axios.post(
          "https://www.googleapis.com/oauth2/v4/token",
          {
            client_id: googleClientId,
            client_secret: googleClientSecret,
            refresh_token: refreshToken,
            grant_type: "refresh_token",
          }
        );
        const { uid } = await getAuth().verifyIdToken(
          refreshResponse.data.id_token
        );
        const token = await getAuth().createCustomToken(uid);
        return { token };
      } catch (error) {
        logger.error(error);
        throw new UnauthorizedError();
      }
    },
    {
      req,
      res,
      next,
      successMessage: "Ok",
    }
  );
};
