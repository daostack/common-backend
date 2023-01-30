import { http } from "./http.connector";
import { resetDB } from "./utils/db";
import { createUser } from "./utils/user";

/** setup firebase */
import "../settings";

const setupForTests = async () => {
  await resetDB();
  await createUser(http);
};

export default setupForTests;
