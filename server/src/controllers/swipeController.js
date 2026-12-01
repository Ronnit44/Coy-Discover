import { recordSwipe, SwipeError } from "../services/swipeService.js";

export function createSwipeController(db) {
  return function postSwipe(request, response, next) {
    const { profileId, action } = request.body ?? {};

    if (!Number.isSafeInteger(profileId) || profileId < 1) {
      return response.status(400).json({ error: "profileId must be a positive integer." });
    }
    if (action !== "like" && action !== "pass") {
      return response.status(400).json({ error: 'action must be either "like" or "pass".' });
    }

    try {
      return response.json(recordSwipe(db, profileId, action));
    } catch (error) {
      if (error instanceof SwipeError) {
        return response.status(error.statusCode).json({ error: error.message });
      }
      return next(error);
    }
  };
}
