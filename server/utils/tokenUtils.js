import jwt from "jsonwebtoken";

/**
 * Generate an access token valid for 15 minutes.
 */
const createAccessToken = (userID) => {
  return jwt.sign({ id: userID, type: "access" }, process.env.JWT_SECRET, {
    expiresIn: "15m",
  });
};

/**
 * Generate a refresh token valid for 7 days.
 * You can add extra info here (like version or device).
 */
const createRefreshToken = (userID) => {
  return jwt.sign(
    {
      id: userID,
      type: "refresh",
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

/**
 * Verify any JWT token.
 */
const verifyToken = (token) => {
  try {
    if (!token) throw new Error("No token provided");
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    console.error("[TokenUtils] Token verification failed:", error.message);
    throw new Error("Invalid token");
  }
};

export { createAccessToken, createRefreshToken, verifyToken };
