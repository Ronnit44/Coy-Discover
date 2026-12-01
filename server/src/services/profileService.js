const PUBLIC_PROFILE_FIELDS = "id, name, age, photo, bio, city, interests";

function toPublicProfile(row) {
  return {
    id: row.id,
    name: row.name,
    age: row.age,
    photo: row.photo,
    bio: row.bio,
    city: row.city,
    interests: JSON.parse(row.interests)
  };
}

export function getAvailableProfiles(db) {
  const rows = db.prepare(`
    SELECT ${PUBLIC_PROFILE_FIELDS}
    FROM profiles
    WHERE NOT EXISTS (
      SELECT 1 FROM swipes WHERE swipes.profile_id = profiles.id
    )
    ORDER BY id
  `).all();
  return rows.map(toPublicProfile);
}

export function getMatches(db) {
  const rows = db.prepare(`
    SELECT matches.id AS match_id, ${PUBLIC_PROFILE_FIELDS.split(", ").map((field) => `profiles.${field}`).join(", ")}
    FROM matches
    JOIN profiles ON profiles.id = matches.profile_id
    ORDER BY matches.created_at DESC, matches.id DESC
  `).all();

  return rows.map((row) => ({
    id: row.match_id,
    profile: toPublicProfile(row)
  }));
}
