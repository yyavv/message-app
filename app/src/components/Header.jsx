import React from "react";
import { motion } from "framer-motion";
import { MessageCircle, Sparkles } from "lucide-react";

const Header = () => {
  return (
    <motion.header
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="bg-gradient-to-r from-space_cadet-500 to-ultra_violet-500 shadow-lg relative overflow-hidden"
    >
      {/* Background decoration */}
      <div className="absolute inset-0 bg-gradient-to-r from-ultra_violet-600/20 to-cambridge_blue-600/20"></div>
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-rosy_brown-300/10 to-transparent rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-cambridge_blue-300/10 to-transparent rounded-full blur-2xl"></div>

      <div className="relative z-10 container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <motion.div
            className="flex items-center space-x-3"
            whileHover={{ scale: 1.05 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <div className="relative">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 bg-gradient-to-r from-rosy_brown-400 to-cambridge_blue-400 rounded-full blur-sm"
              ></motion.div>
              <div className="relative bg-white p-2 rounded-full shadow-lg">
                <MessageCircle className="w-6 h-6 text-ultra_violet-600" />
              </div>
            </div>

            <div>
              <h1 className="text-2xl font-heading font-bold text-white">
                Chat
                <span className="text-gradient bg-gradient-to-r from-rosy_brown-300 to-cambridge_blue-300 bg-clip-text text-transparent">
                  App
                </span>
              </h1>
              <motion.div
                className="flex items-center space-x-1 text-white/70 text-xs"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                <Sparkles className="w-3 h-3" />
                <span>Modern Messaging</span>
              </motion.div>
            </div>
          </motion.div>

          {/* Optional: Add user profile or logout button here */}
          <motion.div
            className="hidden sm:flex items-center space-x-2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="w-8 h-8 bg-gradient-to-r from-rosy_brown-400 to-cambridge_blue-400 rounded-full animate-pulse-slow"></div>
            <div
              className="w-6 h-6 bg-gradient-to-r from-ultra_violet-400 to-space_cadet-400 rounded-full animate-pulse-slow"
              style={{ animationDelay: "0.5s" }}
            ></div>
            <div
              className="w-4 h-4 bg-gradient-to-r from-cambridge_blue-400 to-rosy_brown-400 rounded-full animate-pulse-slow"
              style={{ animationDelay: "1s" }}
            ></div>
          </motion.div>
        </div>
      </div>
    </motion.header>
  );
};

export default Header;
