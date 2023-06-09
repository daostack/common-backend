import { db } from "..";
import { COLLECTIONS } from "../../shared/enums";
import { INotificationModel } from "../../shared/interfaces";


export const createNotification = async (doc: INotificationModel) => {
    return await db.collection(COLLECTIONS.Notification).add(doc);
}
