import db from "../config/db.js";

// Get all books or search by title or author
export const getBooks = (req, res) => {
  try {
    const { search } = req.query || "";
    let books;
    if (search) {
      books = db
        .prepare(
          `
      SELECT id, title, author, totalCopies, availableCopies
      FROM Books
      WHERE title LIKE ? OR author LIKE ?
      ORDER BY title ASC
    `,
        )
        .all(`%${search}%`, `%${search}%`);
    } else {
      books = db
        .prepare(
          `
      SELECT id, title, author, totalCopies, availableCopies
      FROM Books
      ORDER BY title ASC
            `,
        )
        .all();
    }
    res.status(200).json({
      success: true,
      message: "Books fetched successfully",
      books,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch books",
    });
  }
};
