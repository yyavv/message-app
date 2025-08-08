import { client } from "../db.js";

// Validation utilities
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validateUsername = (username) => {
  if (!username || typeof username !== "string") return false;
  const trimmed = username.trim();
  return trimmed.length >= 3 && trimmed.length <= 30;
};

const validatePassword = (password) => {
  if (!password || typeof password !== "string") return false;
  return password.length >= 6 && password.length <= 100;
};

const createUser = async (username, email, password) => {
  try {
    console.log(
      `[UserModel] Creating user with username: ${username}, email: ${email}`
    );

    // Input validation
    if (!username || !email || !password) {
      console.error("[UserModel] Missing required fields for user creation");
      throw new Error("Username, email, and password are required");
    }

    if (!validateUsername(username)) {
      console.error("[UserModel] Invalid username");
      throw new Error("Username must be 3-30 characters long");
    }

    if (!validatePassword(password)) {
      console.error("[UserModel] Invalid password");
      throw new Error("Password must be 6-100 characters long");
    }

    // Email format validation
    if (!validateEmail(email)) {
      console.error("[UserModel] Invalid email format");
      throw new Error("Invalid email format");
    }

    const query = `INSERT INTO USERS (username, email, password) 
      VALUES ($1, $2, $3)
      RETURNING ID, username, email, created_at;`;

    const values = [username, email, password];
    console.log(`[UserModel] Executing query: ${query}`);
    const res = await client.query(query, values);

    if (res.rows.length === 0) {
      console.error("[UserModel] No user returned after creation");
      throw new Error("Failed to create user");
    }

    console.log(
      `[UserModel] User created successfully with ID: ${res.rows[0].id}`
    );
    return res.rows[0];
  } catch (error) {
    console.error(`[UserModel] Error in createUser: ${error.message}`);
    throw error;
  }
};

const getUserByEmail = async (email) => {
  try {
    console.log(`[UserModel] Getting user by email: ${email}`);

    if (!email) {
      console.error("[UserModel] Email is required");
      throw new Error("Email is required");
    }

    const query = `SELECT * FROM USERS WHERE email = $1`;
    console.log(`[UserModel] Executing query: ${query} with email: ${email}`);
    const res = await client.query(query, [email]);

    if (res.rows.length === 0) {
      console.log(`[UserModel] No user found with email: ${email}`);
      return null;
    }

    console.log(`[UserModel] User found with email: ${email}`);
    return res.rows[0];
  } catch (error) {
    console.error(`[UserModel] Error in getUserByEmail: ${error.message}`);
    throw error;
  }
};

const getUserByUsername = async (username) => {
  try {
    console.log(`[UserModel] Getting user by username: ${username}`);

    if (!username) {
      console.error("[UserModel] Username is required");
      throw new Error("Username is required");
    }

    if (username.length < 3) {
      console.error("[UserModel] Username too short for search");
      throw new Error("Username must be at least 3 characters long");
    }

    const query = `SELECT * FROM USERS WHERE username = $1`;
    console.log(
      `[UserModel] Executing query: ${query} with username: ${username}`
    );
    const res = await client.query(query, [username]);

    if (res.rows.length === 0) {
      console.log(`[UserModel] No user found with username: ${username}`);
      return null;
    }

    console.log(`[UserModel] User found with username: ${username}`);
    return res.rows[0];
  } catch (error) {
    console.error(`[UserModel] Error in getUserByUsername: ${error.message}`);
    throw error;
  }
};

const getUserByID = async (id) => {
  try {
    console.log(`[UserModel] Getting user by ID: ${id}`);

    if (!id) {
      console.error("[UserModel] User ID is required");
      throw new Error("User ID is required");
    }

    // Validate that ID is a number
    const numericId = parseInt(id);
    if (isNaN(numericId) || numericId <= 0) {
      console.error(`[UserModel] Invalid user ID: ${id}`);
      throw new Error("Invalid user ID format");
    }

    const query = `SELECT * FROM USERS WHERE ID = $1`;
    console.log(`[UserModel] Executing query: ${query} with ID: ${numericId}`);
    const res = await client.query(query, [numericId]);

    if (res.rows.length === 0) {
      console.log(`[UserModel] No user found with ID: ${numericId}`);
      return null;
    }

    console.log(`[UserModel] User found with ID: ${numericId}`);
    return res.rows[0];
  } catch (error) {
    console.error(`[UserModel] Error in getUserByID: ${error.message}`);
    throw error;
  }
};

const getAllUsers = async () => {
  try {
    console.log("[UserModel] Getting all users");

    const query = `SELECT ID, username, email, created_at FROM USERS ORDER BY created_at DESC`;
    console.log(`[UserModel] Executing query: ${query}`);
    const res = await client.query(query);

    console.log(`[UserModel] Found ${res.rows.length} users`);
    return res.rows;
  } catch (error) {
    console.error(`[UserModel] Error in getAllUsers: ${error.message}`);
    throw error;
  }
};

// Additional utility functions for debugging and management
const updateUser = async (id, updates) => {
  try {
    console.log(`[UserModel] Updating user with ID: ${id}`);
    console.log(`[UserModel] Updates: ${JSON.stringify(updates)}`);

    if (!id) {
      throw new Error("User ID is required");
    }

    const allowedUpdates = ["username", "email"];
    const updateFields = [];
    const values = [];
    let paramIndex = 1;

    for (const [key, value] of Object.entries(updates)) {
      if (allowedUpdates.includes(key) && value !== undefined) {
        updateFields.push(`${key} = $${paramIndex}`);
        values.push(value);
        paramIndex++;
      }
    }

    if (updateFields.length === 0) {
      throw new Error("No valid fields to update");
    }

    values.push(id);
    const query = `
      UPDATE USERS 
      SET ${updateFields.join(", ")}, updated_at = CURRENT_TIMESTAMP 
      WHERE ID = $${paramIndex}
      RETURNING ID, username, email, created_at, updated_at
    `;

    console.log(`[UserModel] Executing update query: ${query}`);
    const res = await client.query(query, values);

    if (res.rows.length === 0) {
      throw new Error("User not found or update failed");
    }

    console.log(`[UserModel] User updated successfully`);
    return res.rows[0];
  } catch (error) {
    console.error(`[UserModel] Error in updateUser: ${error.message}`);
    throw error;
  }
};

const deleteUser = async (id) => {
  try {
    console.log(`[UserModel] Deleting user with ID: ${id}`);

    if (!id) {
      throw new Error("User ID is required");
    }

    const query = `DELETE FROM USERS WHERE ID = $1 RETURNING ID, username, email`;
    console.log(`[UserModel] Executing delete query: ${query}`);
    const res = await client.query(query, [id]);

    if (res.rows.length === 0) {
      throw new Error("User not found");
    }

    console.log(`[UserModel] User deleted successfully`);
    return res.rows[0];
  } catch (error) {
    console.error(`[UserModel] Error in deleteUser: ${error.message}`);
    throw error;
  }
};

const getUserCount = async () => {
  try {
    console.log("[UserModel] Getting user count");

    const query = `SELECT COUNT(*) as count FROM USERS`;
    const res = await client.query(query);

    const count = parseInt(res.rows[0].count);
    console.log(`[UserModel] Total users: ${count}`);
    return count;
  } catch (error) {
    console.error(`[UserModel] Error in getUserCount: ${error.message}`);
    throw error;
  }
};

export {
  createUser,
  getUserByEmail,
  getUserByID,
  getUserByUsername,
  getAllUsers,
  updateUser,
  deleteUser,
  getUserCount,
  validateEmail,
  validateUsername,
  validatePassword,
};
