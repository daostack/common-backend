import { db } from "..";
import { COLLECTIONS } from "../../shared/enums/COLLECTIONS";
import { INotificationModel } from "../../shared/interfaces";
import { TransactionManager } from "./TransactionManager";


export const createNotification = async (doc: INotificationModel, manager: TransactionManager) => {
    const ref =  db.collection(COLLECTIONS.Notification).doc();

    if (manager) {
        manager.set(ref, doc);
    } else {
        await ref.set(doc);
    }
}
