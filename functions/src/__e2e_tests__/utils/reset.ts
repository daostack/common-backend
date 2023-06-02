import { resetFirestoreDb, resetUsers } from "./firebase";

export async function resetEnvironment() {
  await Promise.all([resetFirestoreDb(), resetUsers()]);
}
