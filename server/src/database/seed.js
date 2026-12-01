const profiles = [
  ["Aarav", 23, "Curious about the little things and always up for a spontaneous plan.", "Bengaluru", ["Coffee", "Hiking", "Live music"], "men", 12],
  ["Meera", 22, "Collecting bookstores, breakfast spots, and stories from strangers.", "Bengaluru", ["Books", "Art", "Brunch"], "women", 25],
  ["Rohan", 24, "Weekend cyclist, amateur cook, and firm believer in dessert first.", "Mumbai", ["Cycling", "Cooking", "Movies"], "men", 32],
  ["Ananya", 23, "Usually planning my next trip or looking for the city's best ramen.", "Pune", ["Travel", "Food", "Photography"], "women", 44],
  ["Kabir", 25, "Design by day, terrible puns by night. Let's find a new gig.", "Delhi", ["Design", "Music", "Running"], "men", 51],
  ["Diya", 21, "I make playlists for every occasion, including the walk to the store.", "Chennai", ["Music", "Dancing", "Beach"], "women", 36],
  ["Ishaan", 24, "Here for good conversation and to finally learn pottery.", "Hyderabad", ["Pottery", "Coffee", "Football"], "men", 15],
  ["Tara", 22, "Sunrise person, sunset photographer. Somewhere in between: chai.", "Jaipur", ["Photography", "Nature", "Yoga"], "women", 49],
  ["Vihaan", 26, "Building things, reading sci-fi, and looking for a tennis partner.", "Mumbai", ["Tennis", "Sci-fi", "Tech"], "men", 67],
  ["Naina", 24, "I will absolutely stop to pet your dog. Hope that's okay.", "Bengaluru", ["Dogs", "Baking", "Podcasts"], "women", 13],
  ["Arjun", 22, "Spicy food enthusiast and aspiring (very aspiring) pianist.", "Pune", ["Food", "Piano", "Gaming"], "men", 28],
  ["Sana", 25, "On a mission to see every national park and try every pastry.", "Delhi", ["Travel", "Baking", "Outdoors"], "women", 42],
  ["Dev", 23, "Mostly here to meet someone who laughs at my movie references.", "Kolkata", ["Cinema", "Comedy", "Coffee"], "men", 58],
  ["Ira", 24, "Illustrator, plant parent, and champion of slow Sunday mornings.", "Chennai", ["Illustration", "Plants", "Museums"], "women", 33],
  ["Aditya", 25, "If there's a mountain nearby, I'm probably trying to climb it.", "Dehradun", ["Climbing", "Camping", "Tea"], "men", 7],
  ["Riya", 22, "Learning guitar one chord (and one callus) at a time.", "Hyderabad", ["Guitar", "Indie music", "Reading"], "women", 19],
  ["Neil", 24, "A good meal is better when you cook it together.", "Mumbai", ["Cooking", "Travel", "Chess"], "men", 64],
  ["Mahi", 23, "Weekend flea markets, old cameras, and finding hidden cafés.", "Jaipur", ["Vintage", "Cafés", "Photography"], "women", 31],
  ["Reyansh", 26, "Runner, trivia enthusiast, and very enthusiastic dog uncle.", "Bengaluru", ["Running", "Trivia", "Dogs"], "men", 4],
  ["Aisha", 24, "I make a mean masala chai and an even better road trip playlist.", "Pune", ["Road trips", "Music", "Cooking"], "women", 54],
  ["Kunal", 23, "Big fan of little adventures and finding the best street food.", "Delhi", ["Street food", "Football", "Travel"], "men", 45],
  ["Zoya", 25, "Lover of art galleries, rainy days, and extra-large sweaters.", "Kolkata", ["Art", "Fashion", "Rainy days"], "women", 16],
  ["Manav", 22, "A little competitive at board games, a lot competitive at Uno.", "Chennai", ["Board games", "Books", "Cricket"], "men", 23],
  ["Kiara", 23, "Dancing in the kitchen is a valid form of exercise, right?", "Mumbai", ["Dance", "Fitness", "Food"], "women", 47],
  ["Siddharth", 25, "Looking for a plus-one for concerts and questionable karaoke.", "Hyderabad", ["Concerts", "Karaoke", "Movies"], "men", 69],
  ["Myra", 21, "Creative chaos, colorful socks, and a soft spot for animals.", "Bengaluru", ["Animals", "Crafts", "Nature"], "women", 9],
  ["Parth", 24, "I know a shortcut to the good viewpoint. Want to see it?", "Dehradun", ["Hiking", "Photography", "Maps"], "men", 39],
  ["Simran", 22, "Future architect currently admiring every building I pass.", "Pune", ["Architecture", "Sketching", "Coffee"], "women", 61],
  ["Dhruv", 26, "Early morning surf, late-night tacos. Balance is important.", "Goa", ["Surfing", "Tacos", "Travel"], "men", 21],
  ["Pia", 24, "Bookshop regular and enthusiastic beginner at basically everything.", "Delhi", ["Books", "Pottery", "Yoga"], "women", 38],
  ["Yash", 23, "The friend who brings snacks for the hike. You're welcome.", "Jaipur", ["Hiking", "Snacks", "Photography"], "men", 72],
  ["Avni", 25, "Making my way through a very ambitious list of recipes.", "Kolkata", ["Cooking", "Gardening", "Jazz"], "women", 29]
];

export function seedDatabase(db) {
  const insertProfile = db.prepare(`
    INSERT OR IGNORE INTO profiles (id, name, age, photo, bio, city, interests)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const addIncomingLike = db.prepare(
    "INSERT OR IGNORE INTO incoming_likes (profile_id) VALUES (?)"
  );

  const seed = db.transaction(() => {
    profiles.forEach(([name, age, bio, city, interests, group, photoId], index) => {
      const id = index + 1;
      insertProfile.run(
        id,
        name,
        age,
        `https://randomuser.me/api/portraits/${group}/${photoId}.jpg`,
        bio,
        city,
        JSON.stringify(interests)
      );
    });

    [1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31].forEach((profileId) => {
      addIncomingLike.run(profileId);
    });
  });

  seed();
}
