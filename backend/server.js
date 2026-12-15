import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();
import db from "./config/db.js";
import "./config/seed.js";
import userRoutes from "./routes/user.js";
import bookRoutes from "./routes/book.js";
const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/users", userRoutes);
app.use("/api/books", bookRoutes);

app.get("/", (req, res) => {
  res.json({ message: "Library Management API is running" });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
