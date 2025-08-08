import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageCircle,
  Users,
  MoreHorizontal,
  Phone,
  Video,
} from "lucide-react";
import Message from "./Message";
import MessageInput from "./MessageInput";
import { messageAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import socketService from "../../utils/socket";
import toast from "react-hot-toast";

const ChatWindow = ({ selectedChat }) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const { user } = useAuth();

  useEffect(() => {
    if (selectedChat) {
      loadMessages();

      // Listen for real-time messages
      socketService.onPrivateMessage(handleNewMessage);
      socketService.onGroupMessage(handleNewMessage);

      return () => {
        socketService.removeListener("private_message");
        socketService.removeListener("group_message");
      };
    }
  }, [selectedChat]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const loadMessages = async () => {
    if (!selectedChat) return;

    console.log("Loading messages for chat:", selectedChat);
    setLoading(true);
    try {
      let response;
      if (selectedChat.type === "group") {
        console.log("Loading group messages for group ID:", selectedChat.id);
        response = await messageAPI.getGroupMessages(selectedChat.id);
      } else {
        console.log("Loading private messages for user ID:", selectedChat.id);
        response = await messageAPI.getPrivateMessages(selectedChat.id);
      }

      console.log("Messages API response:", response);

      // Handle different response structures
      let messagesData = [];
      if (response.data) {
        if (response.data.messages) {
          messagesData = response.data.messages;
        } else if (Array.isArray(response.data)) {
          messagesData = response.data;
        } else {
          messagesData = [];
        }
      }

      console.log("Processed messages data:", messagesData);
      setMessages(Array.isArray(messagesData) ? messagesData : []);
    } catch (error) {
      console.error("Error loading messages:", error);
      console.error("Error details:", error.response?.data);
      toast.error("Failed to load messages");
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  const handleNewMessage = (message) => {
    console.log("=== RECEIVED NEW MESSAGE ===");
    console.log("Message:", message);
    console.log("Current chat:", selectedChat);

    if (!selectedChat) return;

    // Check if this message belongs to current chat
    let belongsToCurrentChat = false;

    if (selectedChat.type === "group" && message.group_id === selectedChat.id) {
      belongsToCurrentChat = true;
      console.log("✅ Group message belongs to current chat");
    } else if (
      selectedChat.type === "private" &&
      !message.group_id &&
      ((message.sender_id === user.id &&
        message.receiver_id === selectedChat.id) ||
        (message.sender_id === selectedChat.id &&
          message.receiver_id === user.id))
    ) {
      belongsToCurrentChat = true;
      console.log("✅ Private message belongs to current chat");
    }

    if (!belongsToCurrentChat) {
      console.log("❌ Message does not belong to current chat");
      return;
    }

    console.log("Adding message to current chat");
    setMessages((prev) => {
      const currentMessages = Array.isArray(prev) ? prev : [];

      // Check if message already exists
      const messageExists = currentMessages.some(
        (msg) => msg.id === message.id
      );
      if (messageExists) {
        console.log("Message already exists, not adding");
        return currentMessages;
      }

      // Replace optimistic message if this is from current user
      if (message.sender_id === user.id) {
        const withoutOptimistic = currentMessages.filter(
          (msg) => !msg.isOptimistic
        );
        return [...withoutOptimistic, message];
      }

      return [...currentMessages, message];
    });
  };

  const handleSendMessage = async (messageText) => {
    if (!selectedChat || !messageText.trim()) return;

    console.log("=== SENDING MESSAGE ===");
    console.log("Debug - user:", user);
    console.log("Debug - selectedChat:", selectedChat);
    console.log("Debug - messageText:", messageText);

    try {
      // Create optimistic message for immediate display
      const optimisticMessage = {
        id: `temp-${Date.now()}`, // Temporary ID
        message: messageText,
        sender_id: user.id,
        receiver_id: selectedChat.type === "private" ? selectedChat.id : null,
        group_id: selectedChat.type === "group" ? selectedChat.id : null,
        sent_at: new Date().toISOString(),
        username: user.username,
        isOptimistic: true, // Flag to identify optimistic messages
      };

      // Add optimistic message immediately
      setMessages((prev) => {
        const currentMessages = Array.isArray(prev) ? prev : [];
        console.log("Adding optimistic message");
        return [...currentMessages, optimisticMessage];
      });

      // Send via socket for real-time delivery AND persistence
      if (selectedChat.type === "group") {
        console.log("Sending group message:", selectedChat.id, messageText);
        socketService.sendGroupMessage(selectedChat.id, messageText);
      } else {
        console.log("Sending private message:", selectedChat.id, messageText);
        socketService.sendPrivateMessage(selectedChat.id, messageText);
      }

      console.log("=== MESSAGE SENT ===");
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Failed to send message");

      // Remove optimistic message on error
      setMessages((prev) => {
        const currentMessages = Array.isArray(prev) ? prev : [];
        return currentMessages.filter((msg) => !msg.isOptimistic);
      });
    }
  };

  const handleDeleteMessage = async (messageId) => {
    try {
      await messageAPI.deleteMessage(messageId);
      setMessages((prev) =>
        Array.isArray(prev)
          ? prev.map((msg) =>
              msg.id === messageId ? { ...msg, deleted: true } : msg
            )
          : []
      );
      toast.success("Message deleted");
    } catch (error) {
      console.error("Error deleting message:", error);
      toast.error("Failed to delete message");
    }
  };

  if (!selectedChat) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-payne_gray-900 to-space_cadet-900">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <motion.div
            animate={{
              rotate: [0, 10, -10, 0],
              scale: [1, 1.1, 1],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              repeatDelay: 3,
            }}
            className="w-24 h-24 bg-gradient-to-r from-ultra_violet-500 to-cambridge_blue-500 rounded-full flex items-center justify-center mx-auto mb-6"
          >
            <MessageCircle className="w-12 h-12 text-white" />
          </motion.div>
          <h3 className="text-2xl font-heading font-semibold text-white mb-2">
            Welcome to ChatApp
          </h3>
          <p className="text-payne_gray-400 max-w-md">
            Select a conversation from the sidebar to start chatting, or start a
            new conversation with someone.
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-br from-payne_gray-900 to-space_cadet-900">
      {/* Chat Header */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="p-4 border-b border-white/10 bg-gradient-to-r from-space_cadet-800/80 to-payne_gray-800/80 backdrop-blur-sm"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-gradient-to-r from-ultra_violet-500 to-cambridge_blue-500 rounded-full flex items-center justify-center mr-3">
              {selectedChat.type === "group" ? (
                <Users className="w-5 h-5 text-white" />
              ) : (
                <span className="text-white font-medium">
                  {selectedChat.username?.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <div>
              <h3 className="text-white font-semibold">
                {selectedChat.username || selectedChat.name}
              </h3>
              <p className="text-payne_gray-400 text-sm">
                {selectedChat.type === "group" ? "Group chat" : "Online"}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="p-2 bg-cambridge_blue-500/20 hover:bg-cambridge_blue-500/30 rounded-full transition-colors"
            >
              <Phone className="w-4 h-4 text-cambridge_blue-400" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="p-2 bg-ultra_violet-500/20 hover:bg-ultra_violet-500/30 rounded-full transition-colors"
            >
              <Video className="w-4 h-4 text-ultra_violet-400" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="p-2 bg-rosy_brown-500/20 hover:bg-rosy_brown-500/30 rounded-full transition-colors"
            >
              <MoreHorizontal className="w-4 h-4 text-rosy_brown-400" />
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="loading-spinner"></div>
          </div>
        ) : messages.length > 0 ? (
          <AnimatePresence>
            {messages.map((message, index) => (
              <Message
                key={message.id}
                message={message}
                onDelete={handleDeleteMessage}
                isDeleted={message.deleted}
                chatType={selectedChat?.type}
              />
            ))}
          </AnimatePresence>
        ) : (
          <div className="flex items-center justify-center h-full">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center"
            >
              <MessageCircle className="w-16 h-16 text-payne_gray-600 mx-auto mb-4" />
              <p className="text-payne_gray-400">No messages yet</p>
              <p className="text-payne_gray-500 text-sm">
                Start the conversation!
              </p>
            </motion.div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <MessageInput onSendMessage={handleSendMessage} />
    </div>
  );
};

export default ChatWindow;
