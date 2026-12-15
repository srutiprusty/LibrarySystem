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

// get my loans
export const getMyLoans = (req, res) => {
  try {
    const { userId } = req.params;

    // Check whether the user exists
    const user = db
      .prepare(
        `
      SELECT id, name, role
      FROM Users
      WHERE id = ?
    `,
      )
      .get(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.role !== "member") {
      return res.status(403).json({
        success: false,
        message: "Only members can view their loans",
      });
    }
    // Fetch active loans
    const loans = db
      .prepare(
        `
      SELECT
        Loans.id,
        Loans.userId,
        Loans.bookId,
        Books.title AS bookTitle,
        Books.author AS bookAuthor,
        Loans.borrowedAt,
        Loans.dueDate
      FROM Loans
      JOIN Books ON Loans.bookId = Books.id
      WHERE Loans.userId = ?
        AND Loans.returnedAt IS NULL
      ORDER BY Loans.dueDate ASC
    `,
      )
      .all(userId);

    // Add overdue status
    const currentDate = new Date();

    const activeLoans = loans.map((loan) => ({
      ...loan,
      isOverdue: new Date(loan.dueDate) < currentDate,
    }));

    res.status(200).json({
      success: true,
      count: activeLoans.length,
      loans: activeLoans,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch each member loans",
    });
  }
};

//all loans for librarian panel
export const getAllActiveLoans = (req, res) => {
  try {
    const { librarianId } = req.query;

    if (!librarianId) {
      return res.status(400).json({
        success: false,
        message: "Librarian ID is required",
      });
    }

    // Check whether the selected user is a librarian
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
        message: "Only librarians can view all active loans",
      });
    }

    // Fetch all active loans
    const loans = db
      .prepare(
        `
      SELECT
        Loans.id,
        Loans.userId,
        Users.name AS memberName,
        Loans.bookId,
        Books.title AS bookTitle,
        Books.author AS bookAuthor,
        Loans.borrowedAt,
        Loans.dueDate
      FROM Loans
      JOIN Users ON Loans.userId = Users.id
      JOIN Books ON Loans.bookId = Books.id
      WHERE Loans.returnedAt IS NULL
      ORDER BY Loans.dueDate ASC
    `,
      )
      .all();

    const currentDate = new Date();

    const activeLoans = loans.map((loan) => ({
      ...loan,
      isOverdue: new Date(loan.dueDate) < currentDate,
    }));

    res.status(200).json({
      success: true,
      count: activeLoans.length,
      loans: activeLoans,
    });
  } catch (error) {
    console.error("Get all active loans error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch active loans",
    });
  }
};

// Return a borrowed book
export const returnBook = (req, res) => {
  try {
    const { loanId } = req.params;
    const { userId } = req.body;

    if (!loanId || !userId) {
      return res.status(400).json({
        success: false,
        message: "Loan ID and User ID are required",
      });
    }

    const returnTransaction = db.transaction(() => {
      // Check whether the selected user exists
      const user = db
        .prepare(
          `
        SELECT id, role
        FROM Users
        WHERE id = ?
      `,
        )
        .get(userId);

      if (!user) {
        throw { status: 404, message: "User not found" };
      }

      // Check whether the loan exists and is active
      const loan = db
        .prepare(
          `
        SELECT id, userId, bookId, returnedAt
        FROM Loans
        WHERE id = ?
      `,
        )
        .get(loanId);

      if (!loan) {
        throw { status: 404, message: "Loan not found" };
      }

      if (loan.returnedAt !== null) {
        throw { status: 409, message: "Book has already been returned" };
      }

      // Members can return only their own books
      if (user.role === "member" && loan.userId !== user.id) {
        throw {
          status: 403,
          message: "You can only return your own borrowed books",
        };
      }

      // Update loan return date
      const returnedAt = new Date().toISOString();

      db.prepare(
        `
        UPDATE Loans
        SET returnedAt = ?
        WHERE id = ? AND returnedAt IS NULL
      `,
      ).run(returnedAt, loanId);

      // Increase available copies
      db.prepare(
        `
        UPDATE Books
        SET availableCopies = availableCopies + 1
        WHERE id = ?
      `,
      ).run(loan.bookId);

      return {
        loanId: loan.id,
        userId: loan.userId,
        bookId: loan.bookId,
        returnedAt,
      };
    });

    const result = returnTransaction();

    res.status(200).json({
      success: true,
      message: "Book returned successfully",
      loan: result,
    });
  } catch (error) {
    console.error("Return book error:", error);

    res.status(error.status || 500).json({
      success: false,
      message: error.message || "Failed to return book",
    });
  }
};
