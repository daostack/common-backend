import { string } from "yup";
import { responseExecutor } from "../../util/responseExecutor";
import { NextFunction, Request, Response } from "express";
import axios from "axios";
import { getSecret } from "../../settings";
import { UnauthorizedError } from "../../util";

export const refreshGoogleAccessToken = async (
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
        return {
          status: 200,
          accessToken: refreshResponse.data.access_token,
          idToken: refreshResponse.data.id_token,
        };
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
