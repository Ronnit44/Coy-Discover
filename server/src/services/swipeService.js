export class SwipeError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.name = "SwipeError";
    this.statusCode = statusCode;
  }
}

export function recordSwipe(db, profileId, action) {
  const transaction = db.transaction(() => {
    const profile = db.prepare(
      "SELECT id, name, age, photo FROM profiles WHERE id = ?"
    ).get(profileId);
    if (!profile) {
      throw new SwipeError("Profile not found.", 404);
    }

    const previousSwipe = db.prepare(
      "SELECT 1 FROM swipes WHERE profile_id = ?"
    ).get(profileId);
    if (previousSwipe) {
      throw new SwipeError("You have already swiped on this profile.", 409);
    }
    db.prepare("INSERT INTO swipes (profile_id, action) VALUES (?, ?)").run(profileId, action);

    if (action !== "like") {
      return { success: true, matched: false };
    }

    const incomingLike = db.prepare(
      "SELECT 1 FROM incoming_likes WHERE profile_id = ?"
    ).get(profileId);
    if (!incomingLike) {
      return { success: true, matched: false };
    }

    const match = db.prepare(
      "INSERT INTO matches (profile_id) VALUES (?) RETURNING id"
    ).get(profileId);
    return {
      success: true,
      matched: true,
      match: {
        id: match.id,
        profile
      }
    };
  });

  return transaction();
}
