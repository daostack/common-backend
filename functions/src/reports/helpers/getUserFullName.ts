import { IUser } from "../../shared/interfaces";

export const getUserFullName = (userData?: IUser): string =>
  userData
    ? !userData?.firstName && !userData?.lastName
      ? "Common member"
      : `${userData.firstName || ""} ${userData.lastName || ""}`
    : "";
