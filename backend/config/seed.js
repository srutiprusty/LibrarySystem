import db from "./db.js";

const users = [
  { name: "Alex Morgan", role: "librarian" },
  { name: "Jamie Wilson", role: "member" },
  { name: "Taylor Smith", role: "member" },
  { name: "Jordan Lee", role: "member" },
];

const seedDatabase = db.transaction(() => {
  // Check whether users already exist
  const userCount = db
    .prepare("SELECT COUNT(*) AS count FROM Users")
    .get().count;

  // Insert sample users
  if (userCount === 0) {
    const insertUser = db.prepare(`
      INSERT INTO Users (name, role)
      VALUES (?, ?)
    `);

    users.forEach((user) => {
      insertUser.run(user.name, user.role);
    });
  }

  // Check whether books already exist
  const bookCount = db
    .prepare("SELECT COUNT(*) AS count FROM Books")
    .get().count;

  // Insert sample books
  if (bookCount === 0) {
    const insertBook = db.prepare(`
      INSERT INTO Books (title, author, totalCopies, availableCopies)
      VALUES (?, ?, ?, ?)
    `);

    const books = [
      ["The Lantern Orchard", "Mira Voss", 3, 3],
      ["Small Steps, Long Roads", "Devan Holt", 4, 4],
      ["The Copper Ledger", "Ines Marlow", 2, 2],
      ["A Quiet Harbour", "Tobin Ashe", 3, 3],
      ["The Ninth Window", "Clara Penrose", 1, 1],
      ["Salt and Paper", "Rohan Vale", 2, 2],
      ["Gardens of Glass", "Nell Carrow", 2, 2],
      ["The Mapmaker's Pause", "Idris Fenn", 1, 1],
      ["Winter Arithmetic", "Sana Orwin", 3, 3],
      ["Letters to a Lighthouse", "Piers Langley", 2, 2],
    ];

    for (const book of books) {
      insertBook.run(...book);
    }
  }
});

seedDatabase();

console.log("Sample data initialized successfully");
