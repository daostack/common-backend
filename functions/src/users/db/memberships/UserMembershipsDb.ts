import { BaseEntity, UserMemberships } from "../../../shared/interfaces";
import { DbFactory, DbOperationConfig } from "../../../util";
import { UserMembershipsCollection } from "./UserMembershipsCollection";

const refGetter = (args: { id: string }) => {
  return UserMembershipsCollection.doc(args.id);
};

const baseAdd = DbFactory.add(UserMembershipsCollection);

export const userMembershipsDb = {
  get: DbFactory.get(refGetter),
  add(
    userId: string,
    data: Omit<UserMemberships, keyof BaseEntity>,
    dbConfig: DbOperationConfig
  ) {
    const doc = {
      ...data,
      id: userId,
    };
    return baseAdd(userId, doc, dbConfig);
  },
  update: DbFactory.update(refGetter),
  delete: DbFactory.del(refGetter),
};
