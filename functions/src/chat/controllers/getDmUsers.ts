import { responseExecutor } from "../../util/responseExecutor";
import { NextFunction, Request, Response } from "express";
import { sortBy } from "lodash";
import { userDb } from "../../users/db";
import { getUserDisplayName } from "../../util/user";

export const getDmUsers = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      const users = await userDb.getMany({});
      const data = sortBy(users, (user) => user.firstName.toLowerCase()).map(
        (user) => ({
          uid: user.uid,
          firstName: user.firstName,
          lastName: user.lastName,
          displayName: getUserDisplayName(user),
          photoURL: user.photoURL,
        })
      );
      return { data };
    },
    {
      req,
      res,
      next,
      successMessage: "Ok",
    }
  );
};
