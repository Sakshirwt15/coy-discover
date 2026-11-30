import type { SeedProfile } from "./types";

type Row = [
  name: string,
  age: number,
  city: string,
  bio: string,
  interests: string[],
  likesMe: boolean,
];

// 32 mock profiles. 9 of them have already liked the logged-in user so that
// matches can be demoed quickly. `likesMe` is server-side only.
const ROWS: Row[] = [
  ["Aanya", 21, "IIT Delhi", "Chai over coffee, always. Will beat you at badminton.", ["Badminton", "Chai", "Indie music"], true],
  ["Kabir", 23, "Delhi University", "Aspiring filmmaker. Ask me about my favourite Kubrick shot.", ["Cinema", "Photography", "Street food"], false],
  ["Meera", 20, "BITS Pilani", "Sleep-deprived coder who journals at 2am.", ["Coding", "Journaling", "Anime"], true],
  ["Arjun", 24, "Bengaluru", "Product designer. Weekend trekker. Dog person.", ["Trekking", "Design", "Dogs"], false],
  ["Ishita", 22, "St. Stephen's College", "Poetry, pasta and long walks that turn into long talks.", ["Poetry", "Cooking", "Walking"], false],
  ["Rohan", 22, "NIT Dehradun", "Guitar in the hostel at midnight. Sorry, neighbours.", ["Guitar", "Football", "Memes"], true],
  ["Tara", 21, "Mumbai", "Dancer. Bad at texting, great at showing up.", ["Dance", "Travel", "Brunch"], false],
  ["Vihaan", 25, "Pune", "Startup life by day, stand-up open mics by night.", ["Comedy", "Startups", "Chess"], false],
  ["Naina", 23, "Jawaharlal Nehru University", "Debate club survivor. Will argue about anything except pizza.", ["Debate", "Books", "Pizza"], true],
  ["Aditya", 24, "Hyderabad", "Cricket tragic. Biryani loyalist.", ["Cricket", "Biryani", "Podcasts"], false],
  ["Sanya", 20, "Ashoka University", "Psych major. I will analyse your playlist.", ["Psychology", "Music", "Yoga"], false],
  ["Dev", 22, "IIT Bombay", "Robotics nerd who also bakes surprisingly good brownies.", ["Robotics", "Baking", "Gaming"], false],
  ["Riya", 21, "Christ University", "Thrift flips and film cameras. Ask to see my collection.", ["Fashion", "Film photography", "Thrifting"], true],
  ["Karan", 26, "Gurugram", "Runs marathons, forgets to reply to messages.", ["Running", "Fitness", "Travel"], false],
  ["Zoya", 22, "Jamia Millia Islamia", "Mass comm student. Chronic over-thinker of captions.", ["Writing", "Media", "Coffee"], false],
  ["Neel", 23, "IIM Ahmedabad", "Spreadsheet romantic. Surprisingly good at karaoke.", ["Finance", "Karaoke", "Board games"], false],
  ["Pooja", 21, "Symbiosis Pune", "Plant mom to eleven plants and counting.", ["Plants", "Reading", "Pottery"], true],
  ["Yash", 24, "Chandigarh", "Bike trips to the hills, whenever possible.", ["Biking", "Mountains", "Photography"], false],
  ["Kiara", 20, "Lady Shri Ram College", "Theatre kid in recovery (not really).", ["Theatre", "Poetry", "Dancing"], false],
  ["Samar", 25, "Dehradun", "Chef-in-training. I will cook for you on date two.", ["Cooking", "Hiking", "Jazz"], true],
  ["Anika", 22, "Manipal University", "Marine biology dreams, landlocked reality.", ["Biology", "Swimming", "Documentaries"], false],
  ["Harsh", 23, "IIIT Hyderabad", "ML by day, chess by night. Rated mediocre at both.", ["Machine learning", "Chess", "Coffee"], false],
  ["Myra", 21, "Presidency University", "Bookshop wanderer. Currently reading three books at once.", ["Books", "Art", "Cafes"], false],
  ["Ayaan", 24, "Jaipur", "Architect-to-be. Obsessed with old stepwells.", ["Architecture", "Sketching", "Heritage walks"], true],
  ["Divya", 22, "VIT Vellore", "Stand-up fan, sunset chaser, filter coffee addict.", ["Comedy", "Sunsets", "Filter coffee"], false],
  ["Rahul", 23, "Kolkata", "Adda enthusiast. Rolls from Park Street are a personality trait.", ["Food", "Football", "Cinema"], false],
  ["Simran", 20, "Panjab University", "Bhangra on weekends, anatomy notes on weekdays.", ["Dance", "Medicine", "Music"], false],
  ["Veer", 26, "Lucknow", "Shayari at open mics. Yes, really.", ["Shayari", "Travel", "Tea"], false],
  ["Esha", 22, "Delhi Technological University", "UI/UX intern who rates apps for fun.", ["Design", "Gaming", "Baking"], true],
  ["Nikhil", 25, "Indore", "Fitness coach, closet K-drama watcher.", ["Fitness", "K-dramas", "Cooking"], false],
  ["Tanvi", 21, "Fergusson College", "Trying every momo place in town. Rankings available on request.", ["Momos", "Photography", "Travel"], false],
  ["Ritvik", 23, "IISER Pune", "Astronomy club, night-sky picnics, bad puns.", ["Astronomy", "Puns", "Cycling"], false],
];

export const SEED_PROFILES: SeedProfile[] = ROWS.map(
  ([name, age, city, bio, interests, likesMe], i) => {
    const id = `p${String(i + 1).padStart(2, "0")}`;
    return {
      id,
      name,
      age,
      city,
      bio,
      interests,
      photo: `/api/photo/${id}`,
      likesMe,
    };
  },
);
