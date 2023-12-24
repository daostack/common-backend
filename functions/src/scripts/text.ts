import { db } from "../settings";
import { deleteInboxDocument } from "../users/db/inbox/delete";
import { DbOperationConfig, DbOperationType } from "../util";

async function main() {
  const inboxDoc = await db
    .collection("users")
    .doc("iLbSJMXQLkQIN6vFPwG6ropnNGd2")
    .collection("inbox")
    .doc("dd62b9e1-4beb-4512-aaf0-e2b5022f9e88")
    .get();

  await db.runTransaction(async (transaction) => {
    const dbConfig: DbOperationConfig = {
      transaction,
      type: DbOperationType.Transaction,
    };
    await deleteInboxDocument(inboxDoc as any, dbConfig);
  });
}
main();
