import express from "express";
import { borrowBook } from "../controllers/loanController.js";

const router = express.Router();

router.post("/", borrowBook);

export default router;
