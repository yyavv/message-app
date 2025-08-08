import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users, Search, MessageCircle, Plus, X } from "lucide-react";
import { userAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import Header from "../Header";
import toast from "react-hot-toast";

const UsersList = ({ onStartChat, onClose }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const { user } = useAuth();

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const response = await userAPI.getAllUsers();
      // Filter out current user
      const filteredUsers =
        response.data.users?.filter((u) => u.id !== user?.id) || [];
      setUsers(filteredUsers);
    } catch (error) {
      console.error("Error loading users:", error);
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(
    (user) =>
      user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleStartChat = (selectedUser) => {
    onStartChat(selectedUser);
    if (onClose) onClose();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-space_cadet-900 via-payne_gray-800 to-ultra_violet-900 flex items-center justify-center">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-space_cadet-900 via-payne_gray-800 to-ultra_violet-900">
      <Header />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="container mx-auto px-4 py-8"
      >
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between mb-8"
          >
            <div className="flex items-center">
              <div className="w-12 h-12 bg-gradient-to-r from-ultra_violet-500 to-cambridge_blue-500 rounded-full flex items-center justify-center mr-4">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-heading font-bold text-white">
                  All Users
                </h1>
                <p className="text-payne_gray-400">
                  Find and start conversations
                </p>
              </div>
            </div>

            {onClose && (
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="p-2 bg-red-500/20 hover:bg-red-500/30 rounded-full transition-colors"
              >
                <X className="w-6 h-6 text-red-400" />
              </motion.button>
            )}
          </motion.div>

          {/* Search */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-8"
          >
            <div className="relative max-w-md">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-payne_gray-400" />
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-payne_gray-400 focus:outline-none focus:border-ultra_violet-500 focus:bg-white/15 transition-all duration-200"
              />
            </div>
          </motion.div>

          {/* Users Grid */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence>
              {filteredUsers.length > 0 ? (
                filteredUsers.map((user, index) => (
                  <motion.div
                    key={user.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.02, y: -5 }}
                    className="glass-effect rounded-xl p-6 border border-white/10 shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    <div className="text-center">
                      {/* Avatar */}
                      <div className="w-16 h-16 bg-gradient-to-r from-ultra_violet-500 to-cambridge_blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-white font-bold text-xl">
                          {user.username?.charAt(0).toUpperCase()}
                        </span>
                      </div>

                      {/* User Info */}
                      <h3 className="text-white font-semibold text-lg mb-1">
                        {user.username}
                      </h3>
                      <p className="text-payne_gray-400 text-sm mb-1">
                        {user.email}
                      </p>
                      <p className="text-payne_gray-500 text-xs mb-4">
                        Joined {new Date(user.created_at).toLocaleDateString()}
                      </p>

                      {/* Action Button */}
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleStartChat(user)}
                        className="w-full btn-primary flex items-center justify-center space-x-2"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Start Chat</span>
                      </motion.button>
                    </div>
                  </motion.div>
                ))
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="col-span-full text-center py-12"
                >
                  <Users className="w-16 h-16 text-payne_gray-600 mx-auto mb-4" />
                  <h3 className="text-white text-xl font-semibold mb-2">
                    No users found
                  </h3>
                  <p className="text-payne_gray-400">
                    {searchTerm
                      ? "Try adjusting your search terms"
                      : "No users available"}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-12 text-center"
          >
            <div className="glass-effect rounded-xl p-6 inline-block">
              <p className="text-payne_gray-400">
                <span className="text-ultra_violet-400 font-semibold">
                  {filteredUsers.length}
                </span>
                {searchTerm ? " users found" : " total users"}
              </p>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default UsersList;
