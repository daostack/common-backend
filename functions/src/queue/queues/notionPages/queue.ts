import { QueuePro, QueueProOptions } from "@taskforcesh/bullmq-pro";
import { QueuesEnum } from "../../constants";

export class NotionPagesQueue extends QueuePro {
  constructor(opts?: QueueProOptions) {
    super(QueuesEnum.NOTION_PAGES, opts);
  }
}
