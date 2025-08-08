import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import ChatList from "./ChatList";
import ChatWindow from "./ChatWindow";
import Header from "../Header";

const ChatContainer = ({ selectedChat: initialSelectedChat, onChatSelect }) => {
  const [selectedChat, setSelectedChat] = useState(initialSelectedChat);

  // Update local state when prop changes
  useEffect(() => {
    if (initialSelectedChat) {
      setSelectedChat(initialSelectedChat);
    }
  }, [initialSelectedChat]);

  const handleChatSelect = (chat) => {
    setSelectedChat(chat);
    if (onChatSelect) {
      onChatSelect(chat);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-space_cadet-900 via-payne_gray-800 to-ultra_violet-900">
      <Header />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="flex h-[calc(100vh-80px)]"
      >
        <ChatList onChatSelect={handleChatSelect} selectedChat={selectedChat} />
        <ChatWindow selectedChat={selectedChat} />
      </motion.div>
    </div>
  );
};

export default ChatContainer;
