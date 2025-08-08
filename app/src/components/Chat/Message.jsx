import React from "react";
import { motion } from "framer-motion";
import { Trash2, Clock } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const Message = ({
  message,
  onDelete,
  isDeleted = false,
  chatType = "private",
}) => {
  const { user } = useAuth();
  const isOwn = message.sender_id === user?.id;

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleDelete = () => {
    if (isOwn && !isDeleted) {
      onDelete(message.id);
    }
  };

  if (isDeleted) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`flex ${
          isOwn ? "justify-end" : "justify-start"
        } mb-4 animate-message-in`}
      >
        <div
          className={`message-bubble ${
            isOwn ? "message-sent" : "message-received"
          } opacity-50`}
        >
          <p className="text-sm italic">Message deleted</p>
          <div className="flex items-center justify-between mt-2">
            <span className="text-xs opacity-70 flex items-center">
              <Clock className="w-3 h-3 mr-1" />
              {formatTime(message.sent_at)}
            </span>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      className={`flex ${
        isOwn ? "justify-end" : "justify-start"
      } mb-4 animate-message-in group`}
    >
      <div
        className={`message-bubble ${
          isOwn ? "message-sent" : "message-received"
        } relative ${message.isOptimistic ? "opacity-70" : ""}`}
      >
        {/* Show username for all non-own messages */}
        {!isOwn && (
          <p className="text-xs font-medium text-cambridge_blue-400 mb-1">
            {message.username ||
              message.sender_username ||
              `User ${message.sender_id}`}
          </p>
        )}
        <p className="break-words">{message.message || message.message_text}</p>
        <div className="flex items-center justify-between mt-2">
          <span className="text-xs opacity-70 flex items-center">
            <Clock className="w-3 h-3 mr-1" />
            {formatTime(message.sent_at)}
            {message.isOptimistic && (
              <span className="ml-2 text-xs text-yellow-400">Sending...</span>
            )}
          </span>
          {isOwn && !message.isOptimistic && (
            <motion.button
              initial={{ opacity: 0 }}
              whileHover={{ opacity: 1, scale: 1.1 }}
              className="ml-2 p-1 rounded-full hover:bg-red-500/20 transition-colors opacity-0 group-hover:opacity-100"
              onClick={handleDelete}
              title="Delete message"
            >
              <Trash2 className="w-3 h-3 text-red-400 hover:text-red-300" />
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default Message;
