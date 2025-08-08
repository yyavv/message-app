import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users, MessageCircle, Search, Plus } from "lucide-react";
import { userAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useChat } from "../../context/ChatContext";
import toast from "react-hot-toast";

const ChatList = ({ onChatSelect, selectedChat }) => {
  const { chats, groups, loading: chatLoading } = useChat();
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showNewChat, setShowNewChat] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    loadAllUsers();
  }, []);

  useEffect(() => {
    setLoading(chatLoading);
  }, [chatLoading]);

  // Combine chats and groups for display
  const allChats = React.useMemo(() => {
    console.log("ChatList - chats:", chats, "groups:", groups);
    console.log(
      "ChatList - chats type:",
      typeof chats,
      "is array:",
      Array.isArray(chats)
    );
    console.log(
      "ChatList - groups type:",
      typeof groups,
      "is array:",
      Array.isArray(groups)
    );

    const formattedPrivateChats = Array.isArray(chats)
      ? chats.map((chat) => ({
          ...chat,
          type: "private",
          displayName: chat.username,
          displayImage: null, // Could add user avatar later
        }))
      : [];

    const formattedGroupChats = Array.isArray(groups)
      ? groups.map((group) => ({
          ...group,
          type: "group",
          displayName:
            group.name || group.NAME || group.group_name || `Group ${group.id}`,
          displayImage: null, // Could add group avatar later
        }))
      : [];

    console.log("ChatList - formattedPrivateChats:", formattedPrivateChats);
    console.log("ChatList - formattedGroupChats:", formattedGroupChats);

    const result = [...formattedPrivateChats, ...formattedGroupChats];
    console.log("ChatList - combined result:", result);

    return result;
  }, [chats, groups]);

  const loadAllUsers = async () => {
    try {
      const response = await userAPI.getAllUsers();
      // Filter out current user
      const filteredUsers =
        response.data.users?.filter((u) => u.id !== user?.id) || [];
      setAllUsers(filteredUsers);
    } catch (error) {
      console.error("Error loading users:", error);
    }
  };

  const startNewChat = (selectedUser) => {
    const newChat = {
      id: selectedUser.id,
      username: selectedUser.username,
      email: selectedUser.email,
      type: "private",
    };

    // Check if chat already exists
    const existingChat = allChats.find(
      (chat) => chat.id === selectedUser.id && chat.type === "private"
    );

    if (!existingChat) {
      // Chat doesn't exist, will be added via context when first message is sent
    }

    onChatSelect(newChat);
    setShowNewChat(false);
    setSearchTerm("");
  };

  const filteredChats = Array.isArray(allChats)
    ? allChats.filter((chat) => {
        const searchableText = chat.displayName || "";
        return searchableText.toLowerCase().includes(searchTerm.toLowerCase());
      })
    : [];

  const filteredUsers = Array.isArray(allUsers)
    ? allUsers.filter((user) => {
        const matchesSearch = user.username
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase());
        const notInChats = !allChats.some(
          (chat) => chat.id === user.id && chat.type === "private"
        );
        return matchesSearch && notInChats;
      })
    : [];

  if (loading) {
    return (
      <div className="w-80 bg-gradient-to-b from-space_cadet-800 to-payne_gray-800 border-r border-white/10 flex items-center justify-center">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="w-80 bg-gradient-to-b from-space_cadet-800 to-payne_gray-800 border-r border-white/10 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-white/10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white font-heading font-semibold text-lg">
            Chats
          </h2>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setShowNewChat(!showNewChat)}
            className="p-2 bg-ultra_violet-500 hover:bg-ultra_violet-600 rounded-full transition-colors"
          >
            <Plus className="w-4 h-4 text-white" />
          </motion.button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-payne_gray-400" />
          <input
            type="text"
            placeholder="Search chats..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-payne_gray-400 focus:outline-none focus:border-ultra_violet-500 transition-colors"
          />
        </div>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto">
        <AnimatePresence>
          {showNewChat && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="border-b border-white/10"
            >
              <div className="p-4">
                <h3 className="text-white font-medium mb-3 flex items-center">
                  <Users className="w-4 h-4 mr-2" />
                  Start New Chat
                </h3>
                {filteredUsers.length > 0 ? (
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {filteredUsers.map((user, index) => (
                      <motion.div
                        key={user.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        onClick={() => startNewChat(user)}
                        className="flex items-center p-3 bg-white/5 hover:bg-white/10 rounded-lg cursor-pointer transition-colors"
                      >
                        <div className="w-8 h-8 bg-gradient-to-r from-cambridge_blue-500 to-rosy_brown-500 rounded-full flex items-center justify-center mr-3">
                          <span className="text-white font-medium text-sm">
                            {user.username?.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="text-white font-medium">
                            {user.username}
                          </p>
                          <p className="text-payne_gray-400 text-sm">
                            {user.email}
                          </p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <p className="text-payne_gray-400 text-sm">No users found</p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Existing Chats */}
        <div className="space-y-1 p-2">
          {filteredChats.length > 0 ? (
            filteredChats.map((chat, index) => (
              <motion.div
                key={`${chat.type}-${chat.id}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => onChatSelect(chat)}
                className={`chat-item ${
                  selectedChat?.id === chat.id &&
                  selectedChat?.type === chat.type
                    ? "chat-item-active"
                    : ""
                }`}
              >
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-gradient-to-r from-ultra_violet-500 to-cambridge_blue-500 rounded-full flex items-center justify-center mr-3">
                    {chat.type === "group" ? (
                      <Users className="w-5 h-5 text-white" />
                    ) : (
                      <span className="text-white font-medium">
                        {chat.displayName?.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium truncate">
                      {chat.displayName}
                    </p>
                    <p className="text-payne_gray-400 text-sm truncate">
                      {chat.type === "group"
                        ? `Group • ${
                            chat.lastMessage?.message_text || "No messages yet"
                          }`
                        : chat.lastMessage?.message_text ||
                          chat.email ||
                          "No messages yet"}
                    </p>
                  </div>
                  <div className="flex items-center">
                    <MessageCircle className="w-4 h-4 text-payne_gray-400" />
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-8">
              <MessageCircle className="w-12 h-12 text-payne_gray-400 mx-auto mb-3" />
              <p className="text-payne_gray-400">No chats yet</p>
              <p className="text-payne_gray-500 text-sm">
                Start a new conversation
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatList;
