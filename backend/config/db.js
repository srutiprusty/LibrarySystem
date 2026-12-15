import Database from "better-sqlite3";
import dotenv from "dotenv";

dotenv.config();

const db = new Database(process.env.DB_PATH || "./library.db");

db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS Users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('member', 'librarian'))
  );

  CREATE TABLE IF NOT EXISTS Books (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    totalCopies INTEGER NOT NULL CHECK(totalCopies >= 0),
    availableCopies INTEGER NOT NULL CHECK(
      availableCopies >= 0 AND availableCopies <= totalCopies
    )
  );

  CREATE TABLE IF NOT EXISTS Loans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL,
    bookId INTEGER NOT NULL,
    borrowedAt TEXT NOT NULL,
    dueDate TEXT NOT NULL,
    returnedAt TEXT DEFAULT NULL,
    FOREIGN KEY (userId) REFERENCES Users(id),
    FOREIGN KEY (bookId) REFERENCES Books(id)
  );
`);

console.log("SQLite database connected successfully");

export default db;
