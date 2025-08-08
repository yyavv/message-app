import React, { createContext, useContext, useReducer, useEffect } from "react";
import socketService from "../utils/socket";
import { authAPI } from "../services/api";

// Auth Context
const AuthContext = createContext();

// Auth actions
const AUTH_ACTIONS = {
  LOGIN_START: "LOGIN_START",
  LOGIN_SUCCESS: "LOGIN_SUCCESS",
  LOGIN_FAILURE: "LOGIN_FAILURE",
  LOGOUT: "LOGOUT",
  SET_USER: "SET_USER",
};

// Auth reducer
const authReducer = (state, action) => {
  switch (action.type) {
    case AUTH_ACTIONS.LOGIN_START:
      return {
        ...state,
        loading: true,
        error: null,
      };
    case AUTH_ACTIONS.LOGIN_SUCCESS:
      return {
        ...state,
        loading: false,
        isAuthenticated: true,
        user: action.payload.user,
        token: action.payload.token,
        error: null,
      };
    case AUTH_ACTIONS.LOGIN_FAILURE:
      return {
        ...state,
        loading: false,
        isAuthenticated: false,
        user: null,
        token: null,
        error: action.payload,
      };
    case AUTH_ACTIONS.LOGOUT:
      return {
        ...state,
        loading: false,
        isAuthenticated: false,
        user: null,
        token: null,
        error: null,
      };
    case AUTH_ACTIONS.SET_USER:
      return {
        ...state,
        user: action.payload,
      };
    default:
      return state;
  }
};

// Initial state
const initialState = {
  isAuthenticated: false,
  user: null,
  token: null,
  loading: true, // Start with loading true to prevent immediate logout
  error: null,
};

// Auth Provider component
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Check for existing token on mount
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("token");
      const user = localStorage.getItem("user");

      console.log("Checking auth state - Token exists:", !!token);
      console.log("Checking auth state - User exists:", !!user);

      if (token && user) {
        try {
          const parsedUser = JSON.parse(user);
          console.log("Parsed user:", parsedUser);

          // Test if token is still valid by making a simple API call
          try {
            const response = await authAPI.validateToken();
            console.log("Token validation successful:", response.data);

            dispatch({
              type: AUTH_ACTIONS.LOGIN_SUCCESS,
              payload: {
                token,
                user: parsedUser,
              },
            });

            // Connect to socket with token
            socketService.connect(token);
          } catch (apiError) {
            console.error("Token validation failed:", apiError);
            // Token is invalid, clear storage and set loading to false
            localStorage.removeItem("token");
            localStorage.removeItem("refreshToken");
            localStorage.removeItem("user");
            dispatch({
              type: AUTH_ACTIONS.LOGIN_FAILURE,
              payload: "Token validation failed",
            });
          }
        } catch (error) {
          console.error("Error parsing stored user data:", error);
          localStorage.removeItem("token");
          localStorage.removeItem("refreshToken");
          localStorage.removeItem("user");
          dispatch({
            type: AUTH_ACTIONS.LOGIN_FAILURE,
            payload: "Invalid stored user data",
          });
        }
      } else {
        console.log("No token or user found in localStorage");
        // Don't dispatch logout immediately, just set loading to false
        dispatch({
          type: AUTH_ACTIONS.LOGIN_FAILURE,
          payload: "No stored authentication",
        });
      }
    };

    checkAuth();
  }, []);

  // Login function
  const login = async (credentials, loginFunction) => {
    dispatch({ type: AUTH_ACTIONS.LOGIN_START });

    try {
      const response = await loginFunction(credentials);
      const { user, message, accessToken, refreshToken } = response.data;

      // Use the JWT tokens from backend
      const token = accessToken;

      // Store in localStorage
      localStorage.setItem("token", token);
      localStorage.setItem("refreshToken", refreshToken);
      localStorage.setItem("user", JSON.stringify(user));

      dispatch({
        type: AUTH_ACTIONS.LOGIN_SUCCESS,
        payload: { user, token },
      });

      // Connect to socket
      socketService.connect(token);

      return { success: true, message };
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Login failed";
      dispatch({
        type: AUTH_ACTIONS.LOGIN_FAILURE,
        payload: errorMessage,
      });
      return { success: false, error: errorMessage };
    }
  };

  // Logout function
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    socketService.disconnect();
    dispatch({ type: AUTH_ACTIONS.LOGOUT });
  };

  // Register function
  const register = async (userData, registerFunction) => {
    dispatch({ type: AUTH_ACTIONS.LOGIN_START });

    try {
      const response = await registerFunction(userData);
      const { user, message } = response.data;

      return { success: true, message, user };
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Registration failed";
      dispatch({
        type: AUTH_ACTIONS.LOGIN_FAILURE,
        payload: errorMessage,
      });
      return { success: false, error: errorMessage };
    }
  };

  const value = {
    ...state,
    login,
    logout,
    register,
    dispatch,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export default AuthContext;
