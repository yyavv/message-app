import { Server } from "socket.io";
import { verifyToken } from "../utils/tokenUtils.js";
import * as GroupModel from "../models/GroupModel.js";
import * as UserModel from "../models/UserModel.js";
import { messageHandler } from "./messageHandler.js";
import { setSocketIO } from "../utils/socketUtils.js";

export const onlineUsers = {};

const setupSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: [
        "http://localhost:5173",
        "http://192.168.2.54:5173",
        /^http:\/\/192\.168\.\d+\.\d+:5173$/, // Any local network IP
      ],
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;
    console.log(
      "[Socket] Received token:",
      token ? token.substring(0, 20) + "..." : "No token"
    );

    if (!token) {
      console.log("[Socket] No token provided");
      return next(new Error("No token provided."));
    }
    try {
      const tokenData = verifyToken(token);
      console.log("[Socket] Token verified, user ID:", tokenData.id);

      // Get full user data from database
      const user = await UserModel.getUserByID(tokenData.id);
      console.log(
        "[Socket] User data retrieved:",
        user ? user.username : "No user found"
      );

      socket.user = user;
      next();
    } catch (err) {
      console.error("[Socket] Token verification failed:", err.message);
      next(new Error("Invalid token"));
    }
  });

  io.on("connection", async (socket) => {
    console.log(`[Socket] User connected: ${socket.user.username}`);
    onlineUsers[socket.user.id] = socket.id;

    // Set the global socket instance
    setSocketIO(io);

    const groups = await GroupModel.getUserGroupList(socket.user.id);
    groups.forEach((group) => {
      socket.join(`g-${group.id}`);
    });

    messageHandler(io, socket);

    socket.on("disconnect", () => {
      console.log(`[Socket] User disconnected: ${socket.user.username}`);
      delete onlineUsers[socket.user.id];
    });
  });
};

export { setupSocket };
