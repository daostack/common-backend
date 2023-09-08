import firestore from "@google-cloud/firestore";
import dayjs from "dayjs";
import { CommonError } from "./errors";

const client = new firestore.v1.FirestoreAdminClient();

/**
 * Util for creating a firestore backup for the current
 * firebase project
 */
export const backupUtil = async () => {
  const projectId =
    process.env.GCP_PROJECT || (process.env.GCLOUD_PROJECT as string);
  const databaseName = client.databasePath(projectId, "(default)");

  const timestamp = dayjs().toISOString();

  const bucket =
    projectId === "common-staging-1d426"
      ? `gs://common-staging-1d426.appspot.com/backup/${timestamp}`
      : projectId === "common-production-67641" &&
        `gs://common-production-67641.appspot.com/backup/${timestamp}`;

  if (!bucket) {
    throw new CommonError(
      "EnvironmentError: cannot find the current GCloud project!"
    );
  }

  await client.exportDocuments({
    name: databaseName,
    outputUriPrefix: bucket,
    collectionIds: [],
  });
};
