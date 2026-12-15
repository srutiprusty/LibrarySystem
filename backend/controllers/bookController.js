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

// Add a new book by library
export const addBook = (req, res) => {
  try {
    const { librarianId, title, author, totalCopies } = req.body;

    if (
      !librarianId ||
      !title?.trim() ||
      !author?.trim() ||
      totalCopies === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Librarian ID, title, author and total copies are required",
      });
    }

    if (!Number.isInteger(totalCopies) || totalCopies < 0) {
      return res.status(400).json({
        success: false,
        message: "Total copies must be a non-negative integer",
      });
    }

    const librarian = db
      .prepare(
        `
      SELECT id, role
      FROM Users
      WHERE id = ?
    `,
      )
      .get(librarianId);

    if (!librarian) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (librarian.role !== "librarian") {
      return res.status(403).json({
        success: false,
        message: "Only librarians can add books",
      });
    }

    const result = db
      .prepare(
        `
      INSERT INTO Books (title, author, totalCopies, availableCopies)
      VALUES (?, ?, ?, ?)
    `,
      )
      .run(title.trim(), author.trim(), totalCopies, totalCopies);

    const book = db
      .prepare(
        `
      SELECT id, title, author, totalCopies, availableCopies
      FROM Books
      WHERE id = ?
    `,
      )
      .get(result.lastInsertRowid);

    res.status(201).json({
      success: true,
      message: "Book added to Library successfully",
      book,
    });
  } catch (error) {
    console.error("Add book error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to add book",
    });
  }
};

export const updateBook = (req, res) => {
  try {
    const { bookId } = req.params;
    const { librarianId, title, author, totalCopies } = req.body;

    if (!librarianId) {
      return res.status(400).json({
        success: false,
        message: "Librarian ID is required",
      });
    }

    if (
      title === undefined &&
      author === undefined &&
      totalCopies === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "At least one field is required to update",
      });
    }

    if (title !== undefined && !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Title cannot be empty",
      });
    }

    if (author !== undefined && !author.trim()) {
      return res.status(400).json({
        success: false,
        message: "Author cannot be empty",
      });
    }

    if (
      totalCopies !== undefined &&
      (!Number.isInteger(totalCopies) || totalCopies < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Total copies must be a non-negative integer",
      });
    }

    const librarian = db
      .prepare(
        `
      SELECT id, role FROM Users WHERE id = ?
    `,
      )
      .get(librarianId);

    if (!librarian) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (librarian.role !== "librarian") {
      return res.status(403).json({
        success: false,
        message: "Only librarians can update books",
      });
    }
    console.log("Book ID received:", bookId);
    const book = db
      .prepare(
        `
      SELECT * FROM Books WHERE id = ?
    `,
      )
      .get(bookId);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found",
      });
    }

    const borrowedCopies = book.totalCopies - book.availableCopies;
    const newTotalCopies = totalCopies ?? book.totalCopies;

    if (newTotalCopies < borrowedCopies) {
      return res.status(400).json({
        success: false,
        message: `Total copies cannot be less than ${borrowedCopies}, because those copies are currently borrowed`,
      });
    }

    const newAvailableCopies = newTotalCopies - borrowedCopies;

    db.prepare(
      `
      UPDATE Books
      SET title = ?, author = ?, totalCopies = ?, availableCopies = ?
      WHERE id = ?
    `,
    ).run(
      title?.trim() ?? book.title,
      author?.trim() ?? book.author,
      newTotalCopies,
      newAvailableCopies,
      bookId,
    );

    const updatedBook = db
      .prepare(
        `
      SELECT id, title, author, totalCopies, availableCopies
      FROM Books
      WHERE id = ?
    `,
      )
      .get(bookId);

    res.status(200).json({
      success: true,
      message: "Book updated successfully",
      book: updatedBook,
    });
  } catch (error) {
    console.error("Update book error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update book",
    });
  }
};

export const deleteBook = (req, res) => {
  try {
    const { bookId } = req.params;
    const { librarianId } = req.body;

    if (!librarianId) {
      return res.status(400).json({
        success: false,
        message: "Librarian ID is required",
      });
    }

    const librarian = db
      .prepare(
        `
      SELECT id, role
      FROM Users
      WHERE id = ?
    `,
      )
      .get(librarianId);

    if (!librarian) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (librarian.role !== "librarian") {
      return res.status(403).json({
        success: false,
        message: "Only librarians can delete books",
      });
    }

    const book = db
      .prepare(
        `
      SELECT id, title
      FROM Books
      WHERE id = ?
    `,
      )
      .get(bookId);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found",
      });
    }

    const activeLoans = db
      .prepare(
        `
      SELECT COUNT(*) AS count
      FROM Loans
      WHERE bookId = ? AND returnedAt IS NULL
    `,
      )
      .get(bookId);

    if (activeLoans.count > 0) {
      return res.status(409).json({
        success: false,
        message: "Cannot delete a book with active loans",
      });
    }

    db.prepare(
      `
      DELETE FROM Books
      WHERE id = ?
    `,
    ).run(bookId);

    res.status(200).json({
      success: true,
      message: "Book deleted successfully",
      book,
    });
  } catch (error) {
    console.error("Delete error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete book",
    });
  }
};
