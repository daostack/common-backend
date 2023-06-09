import { string } from "yup";
import { userDb } from "../../users/db";
import { isTest } from "../../util/environment";
import { isDefined } from "../../util/isDefined";

export const isValidEmail = async (email: string) =>
  await string().email().isValid(email);

export const getValidUserEmail = async (
  userId: string,
  filterEmails: string[] = []
) => {
  const user = await userDb.get(userId, false);

  if (!user?.email) return;
  if (filterEmails.includes(user.email)) return;

  const { email } = user;

  if (await isValidEmail(email)) return email;
  else if (!isTest) logger.error(`Invalid email format ${email}`);
};

type GetUserEmailsFilters = { emails?: string[]; userIds?: string[] };

export const getUserEmails = async (
  userIds: string[],
  filters: GetUserEmailsFilters
) => {
  const guardedFilters: GetUserEmailsFilters = {
    emails: [],
    userIds: [],
    ...filters,
  };

  const filteredUserIds = [
    ...new Set(
      userIds.filter((userId) => !guardedFilters.userIds?.includes(userId))
    ),
  ];

  return [
    ...new Set(
      (
        await Promise.all(
          filteredUserIds.map(async (id) =>
            getValidUserEmail(id, guardedFilters.emails)
          )
        )
      ).filter(isDefined)
    ),
  ];
};
