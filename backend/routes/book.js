import express from "express";
import {
  addBook,
  getBooks,
  updateBook,
  deleteBook,
} from "../controllers/bookController.js";

const router = express.Router();

router.get("/", getBooks);
router.post("/add", addBook);
router.put("/:bookId", updateBook);
router.delete("/:bookId", deleteBook);
export default router;
