import { getAppContext } from "../util";
import { NotionApiJobEnum } from "./queues";

export async function scheduleRepeatableJobs() {
  const { queuesManager } = getAppContext();

  // await queuesManager.notionApiQueue.add(
  //   NotionApiJobEnum.SyncAllNotionDbs,
  //   {},
  //   {
  //     repeat: {
  //       every: 60000,
  //     },
  //   }
  // );
}
