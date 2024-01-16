import { User } from "../shared/interfaces";

export const getUserDisplayName = (user: User | undefined) => {
  return (
    user?.displayName ||
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
    user?.email ||
    user?.phoneNumber ||
    "User"
  ).trim();
};
