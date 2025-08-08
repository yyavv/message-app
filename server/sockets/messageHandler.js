import * as MessageModel from "../models/MessageModel.js";
import { onlineUsers } from "./socket.js";

const messageHandler = (io, socket) => {
  socket.on("private_message", async (to, content) => {
    try {
      const message = await MessageModel.sendMessage(
        socket.user.id,
        to,
        null,
        content
      );

      // Send to recipient if online
      const recipientSocketId = onlineUsers[to];
      if (recipientSocketId) {
        io.to(recipientSocketId).emit("private_message", message);
      }

      // Send back to sender (for confirmation)
      socket.emit("private_message", message);
    } catch (error) {
      console.error(`Error on saving private message: ${error}`);
      socket.emit("message_error", { error: "Failed to send message" });
    }
  });

  socket.on("group_message", async (groupID, content) => {
    try {
      const message = await MessageModel.sendMessage(
        socket.user.id,
        null,
        groupID,
        content
      );

      // Send to all group members (including sender)
      io.to(`g-${groupID}`).emit("group_message", message);
    } catch (error) {
      console.error(`Error on saving group message: ${error}`);
      socket.emit("message_error", { error: "Failed to send message" });
    }
  });
};

export { messageHandler };
