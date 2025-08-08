import { io } from "socket.io-client";

class SocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
  }

  connect(token) {
    if (!token) {
      console.error("No token provided for socket connection");
      return;
    }

    console.log(
      "Attempting to connect with token:",
      token.substring(0, 20) + "..."
    );

    // Dynamic socket URL - will use the same host as frontend
    const socketURL =
      window.location.hostname === "localhost"
        ? "http://localhost:3000"
        : `http://${window.location.hostname}:3000`;

    console.log("Socket URL:", socketURL);

    this.socket = io(socketURL, {
      auth: {
        token: token,
      },
      autoConnect: true,
    });

    this.socket.on("connect", () => {
      console.log("Connected to socket server");
      this.isConnected = true;
    });

    this.socket.on("disconnect", () => {
      console.log("Disconnected from socket server");
      this.isConnected = false;
    });

    this.socket.on("connect_error", (error) => {
      console.error("Socket connection error:", error);
      this.isConnected = false;
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }

  // Send private message
  sendPrivateMessage(toUserId, message) {
    if (this.socket && this.isConnected) {
      console.log(
        "Socket: Sending private message to user ID:",
        toUserId,
        "Message:",
        message
      );
      this.socket.emit("private_message", toUserId, message);
    } else {
      console.error("Socket not connected when trying to send private message");
    }
  }

  // Send group message
  sendGroupMessage(groupId, message) {
    if (this.socket && this.isConnected) {
      console.log(
        "Socket: Sending group message to group ID:",
        groupId,
        "Message:",
        message
      );
      this.socket.emit("group_message", groupId, message);
    } else {
      console.error("Socket not connected when trying to send group message");
    }
  }

  // Listen for private messages
  onPrivateMessage(callback) {
    if (this.socket) {
      this.socket.on("private_message", callback);
    }
  }

  // Listen for group messages
  onGroupMessage(callback) {
    if (this.socket) {
      this.socket.on("group_message", callback);
    }
  }

  // Listen for when user is added to a group
  onAddedToGroup(callback) {
    if (this.socket) {
      this.socket.on("added_to_group", callback);
    }
  }

  // Listen for group invitations
  onGroupInvitation(callback) {
    if (this.socket) {
      this.socket.on("group_invitation", callback);
    }
  }

  // Listen for message errors
  onMessageError(callback) {
    if (this.socket) {
      this.socket.on("message_error", callback);
    }
  }

  // Remove listeners
  removeListener(event) {
    if (this.socket) {
      this.socket.off(event);
    }
  }

  // Remove all listeners
  removeAllListeners() {
    if (this.socket) {
      this.socket.removeAllListeners();
    }
  }

  getSocket() {
    return this.socket;
  }
}

// Create singleton instance
const socketService = new SocketService();

export default socketService;
