import * as UserModel from "../models/UserModel.js";
import bcrypt, { hash } from "bcrypt";
import jwt from "jsonwebtoken";
import {
  createAccessToken,
  createRefreshToken,
  verifyToken,
} from "../utils/tokenUtils.js";
import {
  validateEmail,
  validateUsername,
  validatePassword,
  logRequest,
  logResponse,
  sanitizeInput,
  sanitizeUserForResponse,
  handleError,
  createError,
} from "../utils/validation.js";

const registerUser = async (req, res) => {
  try {
    console.log("[UserController] Registration attempt started");
    console.log(`[UserController] Request body: ${JSON.stringify(req.body)}`);

    const { username, email, password } = req.body;

    // Input validation
    if (!username || !email || !password) {
      console.error("[UserController] Missing required fields in registration");
      return res.status(400).json({
        message: "Username, email, and password are required.",
        missing: {
          username: !username,
          email: !email,
          password: !password,
        },
      });
    }

    // Trim whitespace
    const trimmedUsername = username.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (trimmedUsername.length < 3) {
      console.error("[UserController] Username too short");
      return res.status(400).json({
        message: "Username must be at least 3 characters long.",
      });
    }

    if (password.length < 6) {
      console.error("[UserController] Password too short");
      return res.status(400).json({
        message: "Password must be at least 6 characters long.",
      });
    }

    console.log(
      `[UserController] Checking if user exists with email: ${trimmedEmail} or username: ${trimmedUsername}`
    );

    // Check if user already exists
    const existingUserByEmail = await UserModel.getUserByEmail(trimmedEmail);
    const existingUserByUsername = await UserModel.getUserByUsername(
      trimmedUsername
    );

    if (existingUserByEmail) {
      console.log("[UserController] User already exists with this email");
      return res.status(409).json({
        message: "This email is already registered.",
        field: "email",
      });
    }

    if (existingUserByUsername) {
      console.log("[UserController] User already exists with this username");
      return res.status(409).json({
        message: "This username is already taken.",
        field: "username",
      });
    }

    console.log("[UserController] Hashing password");
    const hashedPassword = await bcrypt.hash(password, 10);

    console.log("[UserController] Creating new user");
    const user = await UserModel.createUser(
      trimmedUsername,
      trimmedEmail,
      hashedPassword
    );

    // Remove password from response
    const { password: _, ...userResponse } = user;

    console.log(
      `[UserController] User created successfully with ID: ${user.id}`
    );
    return res.status(201).json({
      message: "User created successfully.",
      user: userResponse,
    });
  } catch (e) {
    console.error(`[UserController] Error registering user: ${e.message}`);
    console.error(`[UserController] Stack trace: ${e.stack}`);
    return res.status(500).json({
      message: "An error occurred while registering. Please try again later.",
      error: process.env.NODE_ENV === "development" ? e.message : undefined,
    });
  }
};

const loginUser = async (req, res) => {
  try {
    console.log("[UserController] Login attempt started");
    console.log(
      `[UserController] Request body: ${JSON.stringify({
        username: req.body.username,
        password: "[HIDDEN]",
      })}`
    );

    const { username, password } = req.body;

    // Input validation
    if (!username || !password) {
      console.error("[UserController] Missing credentials in login");
      return res.status(400).json({
        message: "Username and password are required.",
        missing: {
          username: !username,
          password: !password,
        },
      });
    }

    const trimmedUsername = username.trim();

    if (trimmedUsername.length < 3) {
      console.error("[UserController] Username too short for login");
      return res.status(400).json({
        message: "Invalid username format.",
      });
    }

    console.log(
      `[UserController] Looking for user with username: ${trimmedUsername}`
    );

    // Try to find user by username first, then by email
    let userInfo = await UserModel.getUserByUsername(trimmedUsername);

    if (!userInfo && trimmedUsername.includes("@")) {
      console.log(
        `[UserController] Username looks like email, trying email lookup`
      );
      userInfo = await UserModel.getUserByEmail(trimmedUsername);
    }

    if (!userInfo) {
      console.log(
        `[UserController] No user found with username: ${trimmedUsername}`
      );
      return res.status(404).json({
        message: "No user found with this username.",
        field: "username",
      });
    }

    console.log(`[UserController] User found, comparing passwords`);
    const passwordMatch = await bcrypt.compare(password, userInfo.password);

    if (!passwordMatch) {
      console.log(
        `[UserController] Password mismatch for user: ${trimmedUsername}`
      );
      return res.status(401).json({
        message: "Invalid credentials.",
        field: "password",
      });
    }

    console.log(
      `[UserController] Login successful for user: ${trimmedUsername}`
    );

    console.log(
      `[UserController] UserInfo object:`,
      JSON.stringify(userInfo, null, 2)
    );
    console.log(`[UserController] Available fields:`, Object.keys(userInfo));

    // Extract just the ID - try different field names
    const userId =
      userInfo.id || userInfo.ID || userInfo.Id || userInfo.user_id;
    console.log(`[UserController] User ID found: ${userId}`);

    const response = {
      message: "Login successful.",
      user: {
        id: userId,
        username: userInfo.username,
        email: userInfo.email,
      },
      accessToken: createAccessToken(userId),
      refreshToken: createRefreshToken(userId),
    };

    console.log(
      `[UserController] Sending response: ${JSON.stringify({
        message: response.message,
        user: { id: userInfo.ID, username: userInfo.username },
        hasTokens: !!response.accessToken && !!response.refreshToken,
      })}`
    );

    return res.status(200).json(response);
  } catch (e) {
    console.error(`[UserController] Error in login: ${e.message}`);
    console.error(`[UserController] Stack trace: ${e.stack}`);
    return res.status(500).json({
      message: "An error occurred while logging in. Please try again later.",
      error: process.env.NODE_ENV === "development" ? e.message : undefined,
    });
  }
};

const getAllUsers = async (req, res) => {
  try {
    console.log("[UserController] Getting all users");

    const allUsers = await UserModel.getAllUsers();

    if (!allUsers || allUsers.length === 0) {
      console.log("[UserController] No users found in database");
      return res.status(200).json({
        message: "No users found.",
        users: [],
        count: 0,
      });
    }

    console.log(`[UserController] Retrieved ${allUsers.length} users`);
    return res.status(200).json({
      message: "Users retrieved successfully.",
      users: allUsers,
      count: allUsers.length,
    });
  } catch (e) {
    console.error(`[UserController] Error getting all users: ${e.message}`);
    console.error(`[UserController] Stack trace: ${e.stack}`);
    return res.status(500).json({
      message:
        "An error occurred while retrieving users. Please try again later.",
      error: process.env.NODE_ENV === "development" ? e.message : undefined,
    });
  }
};

// Additional helper function for getting user by ID
const getUserById = async (req, res) => {
  try {
    console.log("[UserController] Getting user by ID");
    const { id } = req.params;

    if (!id) {
      console.error("[UserController] No ID provided");
      return res.status(400).json({
        message: "User ID is required.",
      });
    }

    console.log(`[UserController] Looking for user with ID: ${id}`);
    const user = await UserModel.getUserByID(id);

    if (!user) {
      console.log(`[UserController] No user found with ID: ${id}`);
      return res.status(404).json({
        message: "User not found.",
      });
    }

    // Remove password from response
    const { password, ...userResponse } = user;

    console.log(`[UserController] User found with ID: ${id}`);
    return res.status(200).json({
      message: "User retrieved successfully.",
      user: userResponse,
    });
  } catch (e) {
    console.error(`[UserController] Error getting user by ID: ${e.message}`);
    console.error(`[UserController] Stack trace: ${e.stack}`);
    return res.status(500).json({
      message:
        "An error occurred while retrieving user. Please try again later.",
      error: process.env.NODE_ENV === "development" ? e.message : undefined,
    });
  }
};

// Test token validation
const validateToken = async (req, res) => {
  try {
    console.log("[UserController] Token validation request");

    // If we reach here, token is valid (middleware already validated it)
    const user = req.user; // Set by authToken middleware

    console.log(
      `[UserController] Token validation successful for user: ${user.username}`
    );
    return res.status(200).json({
      message: "Token is valid",
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (e) {
    console.error(`[UserController] Error validating token: ${e.message}`);
    return res.status(500).json({
      message: "Token validation failed",
      error: process.env.NODE_ENV === "development" ? e.message : undefined,
    });
  }
};

export { registerUser, loginUser, getAllUsers, getUserById, validateToken };
