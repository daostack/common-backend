import { COLLECTIONS } from "../enums/COLLECTIONS";

export interface AuditLog {
    operation: 'DeleteDocument';
    collection: COLLECTIONS;
    resourceId: string;
    resource: unknown;
    timeStamp: Date;
}
