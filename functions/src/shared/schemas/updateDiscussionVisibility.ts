import { string, array, object } from "yup";

export const updateDiscussionVisibilityValidationScheme = object({
  ownerId: string().required(),

  discussionId: string().required(),

  circleVisibility: array(string().uuid().required())
    .default([])
    .test("unique", "circle Ids must be unique", (array) => {
      if (array) return array.length === new Set(array).size;
    })
    .optional(),
});
