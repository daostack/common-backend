import { db } from '../../util';
import { COLLECTIONS } from '../enums';
import { AuditLog } from '../interfaces';


export const auditLogsCollection = db.collection(COLLECTIONS.AuditLogs)
    .withConverter<AuditLog>({
        fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): AuditLog {
            return snapshot.data() as AuditLog;
        },

        toFirestore(object): FirebaseFirestore.DocumentData {
            return object;
        }
    });