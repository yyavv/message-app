// Utility functions for input validation and debugging
const LOG_PREFIX = "[Utils]";

// Validation functions
export const validateEmail = (email) => {
  if (!email || typeof email !== "string") {
    console.error(`${LOG_PREFIX} Invalid email type: ${typeof email}`);
    return false;
  }

  const trimmed = email.trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const isValid = emailRegex.test(trimmed);

  if (!isValid) {
    console.error(`${LOG_PREFIX} Invalid email format: ${email}`);
  }

  return isValid;
};

export const validateUsername = (username) => {
  if (!username || typeof username !== "string") {
    console.error(`${LOG_PREFIX} Invalid username type: ${typeof username}`);
    return false;
  }

  const trimmed = username.trim();
  const isValid =
    trimmed.length >= 3 &&
    trimmed.length <= 30 &&
    /^[a-zA-Z0-9_-]+$/.test(trimmed);

  if (!isValid) {
    if (trimmed.length < 3) {
      console.error(
        `${LOG_PREFIX} Username too short: ${trimmed.length} characters`
      );
    } else if (trimmed.length > 30) {
      console.error(
        `${LOG_PREFIX} Username too long: ${trimmed.length} characters`
      );
    } else {
      console.error(
        `${LOG_PREFIX} Username contains invalid characters: ${username}`
      );
    }
  }

  return isValid;
};

export const validatePassword = (password) => {
  if (!password || typeof password !== "string") {
    console.error(`${LOG_PREFIX} Invalid password type: ${typeof password}`);
    return false;
  }

  const isValid = password.length >= 6 && password.length <= 100;

  if (!isValid) {
    if (password.length < 6) {
      console.error(
        `${LOG_PREFIX} Password too short: ${password.length} characters`
      );
    } else {
      console.error(
        `${LOG_PREFIX} Password too long: ${password.length} characters`
      );
    }
  }

  return isValid;
};

// Debugging utilities
export const logRequest = (req, action) => {
  console.log(
    `${LOG_PREFIX} ${action} - Method: ${req.method}, URL: ${req.originalUrl}`
  );
  console.log(
    `${LOG_PREFIX} ${action} - Headers: ${JSON.stringify(req.headers)}`
  );
  console.log(`${LOG_PREFIX} ${action} - Body: ${JSON.stringify(req.body)}`);
  console.log(
    `${LOG_PREFIX} ${action} - Params: ${JSON.stringify(req.params)}`
  );
  console.log(`${LOG_PREFIX} ${action} - Query: ${JSON.stringify(req.query)}`);
};

export const logResponse = (res, action, data) => {
  console.log(`${LOG_PREFIX} ${action} - Status: ${res.statusCode}`);
  console.log(`${LOG_PREFIX} ${action} - Response: ${JSON.stringify(data)}`);
};

export const sanitizeInput = (input) => {
  if (typeof input !== "string") return input;
  return input.trim();
};

export const sanitizeUserForResponse = (user) => {
  if (!user) return null;
  const { password, ...sanitizedUser } = user;
  return sanitizedUser;
};

// Error handling
export const createError = (message, statusCode = 500, field = null) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.field = field;
  return error;
};

export const handleError = (error, res, action) => {
  console.error(`${LOG_PREFIX} Error in ${action}: ${error.message}`);
  console.error(`${LOG_PREFIX} Stack trace: ${error.stack}`);

  const statusCode = error.statusCode || 500;
  const response = {
    message: error.message || "An unexpected error occurred",
    action: action,
  };

  if (error.field) {
    response.field = error.field;
  }

  if (process.env.NODE_ENV === "development") {
    response.error = error.message;
    response.stack = error.stack;
  }

  return res.status(statusCode).json(response);
};
