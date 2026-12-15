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
      ["The Alchemist", "Paulo Coelho", 3, 3],
      ["Atomic Habits", "James Clear", 4, 4],
      ["The Psychology of Money", "Morgan Housel", 2, 2],
      ["Ikigai", "Hector Garcia", 3, 3],
      ["1984", "George Orwell", 1, 1],
      ["To Kill a Mockingbird", "Harper Lee", 2, 2],
      ["Clean Code", "Robert C. Martin", 2, 2],
      ["The Pragmatic Programmer", "Andrew Hunt", 1, 1],
      ["Deep Work", "Cal Newport", 3, 3],
      ["Rich Dad Poor Dad", "Robert Kiyosaki", 2, 2],
    ];

    for (const book of books) {
      insertBook.run(...book);
    }
  }
});

seedDatabase();

console.log("Sample data initialized successfully");
