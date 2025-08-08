import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users, X, Plus, Check, Search } from "lucide-react";
import { userAPI, groupAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";

const CreateGroup = ({ onClose, onGroupCreated }) => {
  const [step, setStep] = useState(1); // 1: Group details, 2: Select members
  const [groupName, setGroupName] = useState("");
  const [allUsers, setAllUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (step === 2) {
      loadUsers();
    }
  }, [step]);

  const loadUsers = async () => {
    try {
      const response = await userAPI.getAllUsers();
      // Filter out current user
      const filteredUsers =
        response.data.users?.filter((u) => u.id !== user?.id) || [];
      setAllUsers(filteredUsers);
    } catch (error) {
      console.error("Error loading users:", error);
      toast.error("Failed to load users");
    }
  };

  const handleNext = () => {
    if (step === 1) {
      if (!groupName.trim()) {
        toast.error("Please enter a group name");
        return;
      }
      setStep(2);
    }
  };

  const handleBack = () => {
    setStep(1);
  };

  const toggleUserSelection = (selectedUser) => {
    setSelectedUsers((prev) => {
      const isSelected = prev.find((u) => u.id === selectedUser.id);
      if (isSelected) {
        return prev.filter((u) => u.id !== selectedUser.id);
      } else {
        return [...prev, selectedUser];
      }
    });
  };

  const handleCreateGroup = async () => {
    if (selectedUsers.length === 0) {
      toast.error("Please select at least one member");
      return;
    }

    setLoading(true);
    const loadingToast = toast.loading("Creating group...");

    try {
      const response = await groupAPI.createGroup({
        groupName: groupName.trim(),
        users: selectedUsers.map((u) => u.id),
      });

      toast.success("Group created successfully!", { id: loadingToast });

      if (onGroupCreated) {
        onGroupCreated(response.data); // Send full response data
      }

      onClose();
    } catch (error) {
      console.error("Error creating group:", error);
      toast.error(error.response?.data?.message || "Failed to create group", {
        id: loadingToast,
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = allUsers.filter(
    (user) =>
      user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-gradient-to-br from-space_cadet-800 to-payne_gray-800 rounded-2xl shadow-2xl w-full max-w-md border border-white/10"
      >
        {/* Header */}
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-gradient-to-r from-ultra_violet-500 to-cambridge_blue-500 rounded-full flex items-center justify-center mr-3">
                <Users className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-white font-heading font-semibold text-lg">
                  Create Group
                </h2>
                <p className="text-payne_gray-400 text-sm">Step {step} of 2</p>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={onClose}
              className="p-2 bg-red-500/20 hover:bg-red-500/30 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-red-400" />
            </motion.button>
          </div>

          {/* Progress bar */}
          <div className="mt-4 flex space-x-2">
            <div
              className={`h-2 flex-1 rounded-full transition-colors ${
                step >= 1 ? "bg-ultra_violet-500" : "bg-white/20"
              }`}
            />
            <div
              className={`h-2 flex-1 rounded-full transition-colors ${
                step >= 2 ? "bg-ultra_violet-500" : "bg-white/20"
              }`}
            />
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
              >
                <div className="space-y-4">
                  <div>
                    <label className="block text-white font-medium mb-2">
                      Group Name
                    </label>
                    <input
                      type="text"
                      value={groupName}
                      onChange={(e) => setGroupName(e.target.value)}
                      placeholder="Enter group name..."
                      className="input-field"
                      autoFocus
                    />
                  </div>

                  <div className="pt-4">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleNext}
                      disabled={!groupName.trim()}
                      className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next: Select Members
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <div className="space-y-4">
                  {/* Search */}
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-payne_gray-400" />
                    <input
                      type="text"
                      placeholder="Search users..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-payne_gray-400 focus:outline-none focus:border-ultra_violet-500 transition-colors"
                    />
                  </div>

                  {/* Selected users count */}
                  <div className="text-center">
                    <span className="text-payne_gray-400 text-sm">
                      {selectedUsers.length} member
                      {selectedUsers.length !== 1 ? "s" : ""} selected
                    </span>
                  </div>

                  {/* Users list */}
                  <div className="max-h-64 overflow-y-auto space-y-2">
                    {filteredUsers.map((user) => {
                      const isSelected = selectedUsers.find(
                        (u) => u.id === user.id
                      );
                      return (
                        <motion.div
                          key={user.id}
                          whileHover={{ scale: 1.02 }}
                          onClick={() => toggleUserSelection(user)}
                          className={`p-3 rounded-lg cursor-pointer transition-all ${
                            isSelected
                              ? "bg-ultra_violet-500/20 border border-ultra_violet-500/50"
                              : "bg-white/5 hover:bg-white/10 border border-transparent"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center">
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
                            </div>
                            {isSelected && (
                              <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className="w-6 h-6 bg-ultra_violet-500 rounded-full flex items-center justify-center"
                              >
                                <Check className="w-4 h-4 text-white" />
                              </motion.div>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>

                  {/* Actions */}
                  <div className="flex space-x-3 pt-4">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleBack}
                      className="flex-1 btn-secondary"
                    >
                      Back
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleCreateGroup}
                      disabled={selectedUsers.length === 0 || loading}
                      className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? (
                        <div className="loading-spinner mx-auto" />
                      ) : (
                        "Create Group"
                      )}
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default CreateGroup;
