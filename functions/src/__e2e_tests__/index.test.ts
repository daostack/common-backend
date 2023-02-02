const testCreator = require("firebase-functions-test");

export const test = testCreator({
  databaseURL: "https://common-dev-dea4e.firebaseio.com",
  projectId: "common-dev-dea4e",
});
