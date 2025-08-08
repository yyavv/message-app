import { onlineUsers } from "../sockets/socket.js";

let io = null;

export const setSocketIO = (socketInstance) => {
  io = socketInstance;
};

export const getSocketIO = () => {
  return io;
};

export const emitToUser = (userId, event, data) => {
  if (io) {
    const socketId = onlineUsers[userId];
    if (socketId) {
      io.to(socketId).emit(event, data);
    }
  }
};

export const emitToGroup = (groupId, event, data) => {
  if (io) {
    io.to(`g-${groupId}`).emit(event, data);
  }
};
