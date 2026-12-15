import db from "../config/db.js";

// Borrow a book
export const borrowBook = (req, res) => {
  try {
    const { userId, bookId } = req.body;

    if (!userId || !bookId) {
      return res.status(400).json({
        success: false,
        message: "User ID and Book ID are required",
      });
    }

    const borrowTransaction = db.transaction(() => {
      // Check whether the user exists
      const user = db.prepare("SELECT * FROM Users WHERE id = ?").get(userId);

      if (!user) {
        throw { status: 404, message: "User not found" };
      }

      if (user.role !== "member") {
        throw {
          status: 403,
          message: "Only members can borrow books",
        };
      }

      // Check whether the book exists
      const book = db.prepare("SELECT * FROM Books WHERE id = ?").get(bookId);

      if (!book) {
        throw { status: 404, message: "Book not found" };
      }

      // Check the member's active loan count
      const activeLoans = db
        .prepare(
          `
        SELECT COUNT(*) AS count
        FROM Loans
        WHERE userId = ? AND returnedAt IS NULL
      `,
        )
        .get(userId);

      if (activeLoans.count >= 3) {
        throw {
          status: 409,
          message: "Maximum limit of 3 active loans reached",
        };
      }

      // Calculate borrowed date and due date (14 days)
      const borrowedAt = new Date();
      const dueDate = new Date(borrowedAt);

      dueDate.setUTCDate(dueDate.getUTCDate() + 14);

      const borrowedAtISO = borrowedAt.toISOString();
      const dueDateISO = dueDate.toISOString();

      // Decrease available copies
      const updateResult = db
        .prepare(
          `
        UPDATE Books
        SET availableCopies = availableCopies - 1
        WHERE id = ? AND availableCopies > 0
      `,
        )
        .run(bookId);

      if (updateResult.changes === 0) {
        throw {
          status: 409,
          message: "No copies available for this book",
        };
      }

      // Insert loan record
      const result = db
        .prepare(
          `
        INSERT INTO Loans (userId, bookId, borrowedAt, dueDate)
        VALUES (?, ?, ?, ?)
      `,
        )
        .run(userId, bookId, borrowedAtISO, dueDateISO);

      // Fetch loan details with member and book information
      const loan = db
        .prepare(
          `
        SELECT
          Loans.id,
          Loans.userId,
          Users.name AS memberName,
          Loans.bookId,
          Books.title AS bookTitle,
          Loans.borrowedAt,
          Loans.dueDate
        FROM Loans
        JOIN Users ON Loans.userId = Users.id
        JOIN Books ON Loans.bookId = Books.id
        WHERE Loans.id = ?
      `,
        )
        .get(result.lastInsertRowid);

      return loan;
    });

    const loan = borrowTransaction();

    res.status(201).json({
      success: true,
      message: "Book borrowed successfully",
      loan,
    });
  } catch (error) {
    console.error("Error borrowing book:", error);

    res.status(error.status || 500).json({
      success: false,
      message: error.message || "Failed to borrow book",
    });
  }
};
