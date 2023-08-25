import { User } from "../shared/interfaces";

export const getUserDisplayName = (user: User) => {
  return (
    [user.firstName, user.lastName].filter(Boolean).join(" ").trim() ||
    user.displayName?.trim()
  );
};
