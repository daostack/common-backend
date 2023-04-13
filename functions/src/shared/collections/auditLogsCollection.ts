import { db } from '../../util';
import { COLLECTIONS } from '../enums/COLLECTIONS';
import { AuditLog } from '../interfaces/AuditLog';


export const auditLogsCollection = db.collection(COLLECTIONS.AuditLogs)
    .withConverter<AuditLog>({
        fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): AuditLog {
            return snapshot.data() as AuditLog;
        },

        toFirestore(object): FirebaseFirestore.DocumentData {
            return object;
        }
    });