/* eslint-disable no-console */
import admin from 'firebase-admin';

export async function batchProcess<T, U = T>(
  query: admin.firestore.CollectionReference<T>,
  process: (snap: admin.firestore.QuerySnapshot<T>) => Promise<U[]>,
  limit: number
) {
  const items: U[] = [];
  let startAfter: admin.firestore.DocumentSnapshot<T> | undefined;
  let count = 0;
  let page = 0;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    // eslint-disable-next-line no-await-in-loop
    const snapshot = await (startAfter
      ? query.startAfter(startAfter).limit(limit)
      : query.limit(limit)
    ).get();
    console.log(`Page: ${page}`);
    // eslint-disable-next-line no-await-in-loop
    items.push(...(await process(snapshot)));
    count += snapshot.size;
    if (snapshot.docs.length !== limit) {
      break;
    } else {
      startAfter = snapshot.docs[snapshot.docs.length - 1];
      page += 1;
    }
  }
  console.log(`Total Objects processed: ${count}`);

  return items;
}
