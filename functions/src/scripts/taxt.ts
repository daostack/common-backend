import { NotionApiJobEnum, notionApiQueue } from "../queue/queues";

async function main() {
  await notionApiQueue.add(NotionApiJobEnum.SyncDiscussionToNotion, {});
}

main();
