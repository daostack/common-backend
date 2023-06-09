import { COLLECTIONS } from "../enums";

export interface AuditLog {
    operation: 'DeleteDocument';
    collection: COLLECTIONS;
    resourceId: string;
    resource: unknown;
    timeStamp: Date;
}
