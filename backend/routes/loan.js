import express from "express";
import {
  borrowBook,
  getAllActiveLoans,
  getMyLoans,
  returnBook,
} from "../controllers/loanController.js";

const router = express.Router();

router.post("/", borrowBook);
router.get("/my/:userId", getMyLoans);
router.get("/active", getAllActiveLoans);
router.patch("/returnbook/:loanId", returnBook);

export default router;
