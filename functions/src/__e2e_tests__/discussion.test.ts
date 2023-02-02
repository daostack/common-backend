import { expect } from "chai";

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

describe("discussions", () => {
  const http = new HttpConnector(alice);
  let commonId: string;

  before(async () => {
    const common = await initCommon(http);
    commonId = common.commonId;
  });

  it("create", async () => {
    expect(typeof commonId).to.be.eq("string");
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

    before(async () => {
      const create = await createDiscussion(
        commonId,
        DISCUSSION.title,
        DISCUSSION.message,
        http
      );
      discussionId = create.id;

      expect(create.title).to.be.eq(DISCUSSION.title);
      expect(create.message).to.be.eq(DISCUSSION.message);
      // expect(create.message).toBe(DISCUSSION_CREATED_SUCCESS);

      const msg = await postDiscussionMessage(
        discussionId,
        MESSAGE_TEXT,
        http.logged.uid,
        commonId,
        http
      );

      messageId = msg.id;

      expect(msg.message).to.be.eq(MESSAGE_CREATED_SUCCESS);
    });

    it("created correctly", async () => {
      const discussion = await readFullDiscussion(discussionId);

      expect(discussion.discussion.title).to.be.eq(DISCUSSION.title);
      expect(discussion.discussion.message).to.be.eq(DISCUSSION.message);
      expect(discussion.discussion.editedAt).to.be.undefined;

      expect(discussion.messages.length).to.be.eq(1);
      expect(discussion.messages[0].id).to.be.eq(messageId);
      expect(discussion.messages[0].text).to.be.eq(MESSAGE_TEXT);
    });

    describe("edit discussion", () => {
      before(async () => {
        await editDiscussion(
          discussionId,
          DISCUSSION_2.title,
          DISCUSSION_2.message,
          http
        );

        // expect(discussion.message).toBe(DISCUSSION_UPDATED_SUCCESS);
      });

      it("edited", async () => {
        const discussion = await readFullDiscussion(discussionId);

        expect(discussion.discussion.title).to.be.eq(DISCUSSION_2.title);
        expect(discussion.discussion.message).to.be.eq(DISCUSSION_2.message);
        expect(discussion.discussion.editedAt).to.not.be.undefined;
        expect(discussion.discussion.editedAt?.seconds).to.be.a('number');

        expect(discussion.messages.length).to.be.eq(1);
        expect(discussion.messages[0].id).to.be.eq(messageId);
        expect(discussion.messages[0].text).to.be.eq(MESSAGE_TEXT);
      });
    });

    describe("edit message", () => {
      before(async () => {
        const msg = await editDiscussionMessage(
          messageId,
          MESSAGE_TEXT_2,
          http.logged.uid,
          http
        );

        expect(msg.message).to.be.eq(MESSAGE_UPDATED_SUCCESS);
      });

      it("edited", async () => {
        const discussion = await readFullDiscussion(discussionId);

        expect(discussion.messages.length).to.be.eq(1);
        expect(discussion.messages[0].id).to.be.eq(messageId);
        expect(discussion.messages[0].text).to.be.eq(MESSAGE_TEXT_2);
      });
    });
  });
});
