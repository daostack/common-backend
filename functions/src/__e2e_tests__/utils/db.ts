import { getFirestore } from "firebase-admin/firestore";

export const resetDB = async () => {
  /** DO NOT DELETE */
  if (!process.env.FIRESTORE_EMULATOR_HOST) {
    throw new Error(
      "Test can only run on emulator. It will delete all current data"
    );
  }

  const db = getFirestore();

  console.log({ db });

  const collections = await db.listCollections();
  await Promise.all(
    collections.map(async (collection) => {
      const docs = await collection.listDocuments();
      return Promise.all(
        docs.map(async (doc) => {
          await doc.delete();
        })
      );
    })
  );
};
