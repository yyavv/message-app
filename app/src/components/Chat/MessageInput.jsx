import React, { useState } from "react";
import { motion } from "framer-motion";
import { Send, Smile, Paperclip } from "lucide-react";

const MessageInput = ({ onSendMessage, disabled = false }) => {
  const [message, setMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (message.trim() && !disabled) {
      onSendMessage(message.trim());
      setMessage("");
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleInputChange = (e) => {
    setMessage(e.target.value);
    setIsTyping(e.target.value.length > 0);
  };

  return (
    <motion.div
      initial={{ y: 50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="p-4 border-t border-white/10 bg-gradient-to-r from-space_cadet-800/80 to-payne_gray-800/80 backdrop-blur-sm"
    >
      <form onSubmit={handleSubmit} className="flex items-end space-x-3">
        {/* Attachment button */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="p-3 bg-cambridge_blue-500/20 hover:bg-cambridge_blue-500/30 rounded-full transition-colors border border-cambridge_blue-500/30"
          title="Attach file"
        >
          <Paperclip className="w-5 h-5 text-cambridge_blue-400" />
        </motion.button>

        {/* Message input container */}
        <div className="flex-1 relative">
          <div className="relative">
            <textarea
              value={message}
              onChange={handleInputChange}
              onKeyPress={handleKeyPress}
              placeholder={
                disabled
                  ? "Select a chat to start messaging..."
                  : "Type your message..."
              }
              disabled={disabled}
              rows={1}
              className="w-full px-4 py-3 pr-12 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-payne_gray-400 focus:outline-none focus:border-ultra_violet-500 focus:bg-white/15 transition-all duration-200 resize-none disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                minHeight: "48px",
                maxHeight: "120px",
                overflowY: message.length > 100 ? "auto" : "hidden",
              }}
            />

            {/* Emoji button */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.1 }}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 rounded-full hover:bg-white/10 transition-colors"
              title="Add emoji"
            >
              <Smile className="w-5 h-5 text-payne_gray-400 hover:text-ultra_violet-400" />
            </motion.button>
          </div>

          {/* Typing indicator */}
          {isTyping && !disabled && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute -top-8 left-2 text-xs text-ultra_violet-400 bg-space_cadet-700/80 px-2 py-1 rounded-lg backdrop-blur-sm"
            >
              Typing...
            </motion.div>
          )}
        </div>

        {/* Send button */}
        <motion.button
          type="submit"
          disabled={!message.trim() || disabled}
          whileHover={{ scale: disabled || !message.trim() ? 1 : 1.05 }}
          whileTap={{ scale: disabled || !message.trim() ? 1 : 0.95 }}
          className={`p-3 rounded-full transition-all duration-200 ${
            message.trim() && !disabled
              ? "bg-gradient-to-r from-ultra_violet-500 to-ultra_violet-600 hover:from-ultra_violet-600 hover:to-ultra_violet-700 shadow-lg shadow-ultra_violet-500/30"
              : "bg-payne_gray-600 cursor-not-allowed opacity-50"
          }`}
        >
          <Send className="w-5 h-5 text-white" />
        </motion.button>
      </form>

      {/* Character count */}
      {message.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-2 text-right"
        >
          <span
            className={`text-xs ${
              message.length > 500 ? "text-red-400" : "text-payne_gray-400"
            }`}
          >
            {message.length}/1000
          </span>
        </motion.div>
      )}
    </motion.div>
  );
};

export default MessageInput;
