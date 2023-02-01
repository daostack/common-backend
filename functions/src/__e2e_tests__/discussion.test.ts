import "../util/logger";
import { successMessage as MESSAGE_CREATED_SUCCESS } from "../discussion/controllers/discussionMessage/create";
import { successMessage as MESSAGE_UPDATED_SUCCESS } from "../discussion/controllers/discussionMessage/update";
// import { successMessage as DISCUSSION_CREATED_SUCCESS } from "../discussion/controllers/discussion/create";

import { alice } from "./utils/mocked.users";
import { initCommon } from "./utils/init";
import { HttpConnector } from "./http.connector";
import {
  createDiscussion,
  editDiscussion,
  editDiscussionMessage,
  postDiscussionMessage,
  readFullDiscussion,
} from "./utils/discussion";

jest.setTimeout(60 * 60 * 24 * 1000);
jest.mock("../settings");

describe.only("discussions", () => {
  const http = new HttpConnector(alice);
  let commonId: string;

  beforeAll(async () => {
    const common = await initCommon(http);
    commonId = common.commonId;
  });

  test("create", async () => {
    expect(typeof commonId).toBe("string");
  });

  describe("create", () => {
    let discussionId: string;
    let messageId: string;

    const DISCUSSION = {
      title: "A test discussion",
      message: "A test dicussion text",
    };
    const MESSAGE_TEXT = "A test message";
    const MESSAGE_TEXT_2 = "A test message 2";

    const DISCUSSION_2 = {
      title: "A test discussion 2",
      message: "A test dicussion text 2",
    };

    beforeAll(async () => {
      const create = await createDiscussion(
        commonId,
        DISCUSSION.title,
        DISCUSSION.message,
        http
      );
      discussionId = create.id;

      expect(create.title).toBe(DISCUSSION.title);
      expect(create.message).toBe(DISCUSSION.message);
      // expect(create.message).toBe(DISCUSSION_CREATED_SUCCESS);

      const msg = await postDiscussionMessage(
        discussionId,
        MESSAGE_TEXT,
        http.logged.uid,
        commonId,
        http
      );

      messageId = msg.id;

      expect(msg.message).toBe(MESSAGE_CREATED_SUCCESS);
    });

    test("created correctly", async () => {
      const discussion = await readFullDiscussion(discussionId);

      expect(discussion.discussion.title).toBe(DISCUSSION.title);
      expect(discussion.discussion.message).toBe(DISCUSSION.message);

      expect(discussion.messages.length).toBe(1);
      expect(discussion.messages[0].id).toBe(messageId);
      expect(discussion.messages[0].text).toBe(MESSAGE_TEXT);
    });

    describe("edit discussion", () => {
      beforeAll(async () => {
        await editDiscussion(
          discussionId,
          DISCUSSION_2.title,
          DISCUSSION_2.message,
          http
        );

        // expect(discussion.message).toBe(DISCUSSION_UPDATED_SUCCESS);
      });

      test("edited", async () => {
        const discussion = await readFullDiscussion(discussionId);

        expect(discussion.discussion.title).toBe(DISCUSSION_2.title);
        expect(discussion.discussion.message).toBe(DISCUSSION_2.message);

        expect(discussion.messages.length).toBe(1);
        expect(discussion.messages[0].id).toBe(messageId);
        expect(discussion.messages[0].text).toBe(MESSAGE_TEXT);
      });
    });

    describe("edit message", () => {
      beforeAll(async () => {
        const msg = await editDiscussionMessage(
          messageId,
          MESSAGE_TEXT_2,
          http.logged.uid,
          http
        );

        expect(msg.message).toBe(MESSAGE_UPDATED_SUCCESS);
      });

      test("edited", async () => {
        const discussion = await readFullDiscussion(discussionId);

        expect(discussion.messages.length).toBe(1);
        expect(discussion.messages[0].id).toBe(messageId);
        expect(discussion.messages[0].text).toBe(MESSAGE_TEXT_2);
      });
    });
  });
});
