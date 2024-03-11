import { responseExecutor } from "../../util/responseExecutor";
import { NextFunction, Request, Response } from "express";
import { UnauthorizedError } from "../../util";
import jwt from "jsonwebtoken";
import { ADMIN_KEYS } from "../../shared/configs";

export const getCustomToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      const token = jwt.sign(
        {
          iss: ADMIN_KEYS.client_email,
          sub: ADMIN_KEYS.client_email,
          aud: "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit",
          iat: Math.floor(Date.now() / 1000),
          exp: Math.floor(Date.now() / 1000) + 5 * 60,
          uid: req.user.uid,
        },
        ADMIN_KEYS.private_key,
        { algorithm: "RS256" }
      );
      return { token };
    },
    {
      req,
      res,
      next,
      successMessage: "Token obtained successfully",
    }
  );
};
