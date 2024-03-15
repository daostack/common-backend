import { QueuePro, QueueProOptions } from "@taskforcesh/bullmq-pro";
import { QueuesEnum } from "../../constants";

export class NotionApiQueue extends QueuePro {
  constructor(opts?: QueueProOptions) {
    super(QueuesEnum.NOTION_API, opts);
  }
}
