import db from "../config/db.js";

// Get all mock users
export const getUsers = (req, res) => {
  try {
    const users = db
      .prepare(
        `
      SELECT id, name, role
      FROM Users
      ORDER BY name ASC
    `,
      )
      .all();

    res.status(200).json({
      success: true,
      message: "Fetched all users successfully ",
      users,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch users" });
  }
};
