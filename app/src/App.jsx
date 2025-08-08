import React, { useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ChatProvider } from "./context/ChatContext";
import AuthContainer from "./components/Auth/AuthContainer";
import ChatContainer from "./components/Chat/ChatContainer";
import UsersList from "./components/Users/UsersList";
import CreateGroup from "./components/Group/CreateGroup";
import ErrorBoundary from "./components/ErrorBoundary";

// Protected Route component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-space_cadet-900 via-payne_gray-800 to-ultra_violet-900 flex items-center justify-center">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return isAuthenticated ? children : <Navigate to="/auth" />;
};

// Main App Content
const AppContent = () => {
  const { isAuthenticated } = useAuth();
  const [showUsers, setShowUsers] = useState(false);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [selectedChat, setSelectedChat] = useState(null);

  const handleStartChat = (user) => {
    // Create a chat object from the selected user
    const newChat = {
      id: user.id,
      username: user.username,
      email: user.email,
      type: "private",
    };

    setSelectedChat(newChat);
    setShowUsers(false);
    console.log("Starting chat with:", user);
  };

  const handleGroupCreated = (group) => {
    // Create a chat object from the newly created group
    if (group && group.result && group.result.group) {
      const newGroupChat = {
        id: group.result.group.id,
        name: group.result.group.name,
        type: "group",
        members: group.result.members || [],
      };

      setSelectedChat(newGroupChat);
      console.log("Group created and selected:", group);
    }
    setShowCreateGroup(false);
  };

  if (!isAuthenticated) {
    return <AuthContainer />;
  }

  return (
    <>
      <ChatContainer
        selectedChat={selectedChat}
        onChatSelect={setSelectedChat}
      />

      {/* Modals */}
      <AnimatePresence>
        {showUsers && (
          <UsersList
            onStartChat={handleStartChat}
            onClose={() => setShowUsers(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showCreateGroup && (
          <CreateGroup
            onClose={() => setShowCreateGroup(false)}
            onGroupCreated={handleGroupCreated}
          />
        )}
      </AnimatePresence>

      {/* Global actions - positioned at top right to avoid message input */}
      <div className="fixed top-6 right-6 flex flex-col space-y-3 z-40">
        <button
          onClick={() => setShowCreateGroup(true)}
          className="w-14 h-14 bg-gradient-to-r from-ultra_violet-500 to-ultra_violet-600 hover:from-ultra_violet-600 hover:to-ultra_violet-700 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center group"
          title="Create Group"
        >
          <svg
            className="w-6 h-6 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
        </button>

        <button
          onClick={() => setShowUsers(true)}
          className="w-14 h-14 bg-gradient-to-r from-cambridge_blue-500 to-cambridge_blue-600 hover:from-cambridge_blue-600 hover:to-cambridge_blue-700 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center"
          title="Browse Users"
        >
          <svg
            className="w-6 h-6 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
            />
          </svg>
        </button>
      </div>
    </>
  );
};

// Main App component
function App() {
  return (
    <AuthProvider>
      <ErrorBoundary>
        <Router>
          <div className="App">
            <Toaster
              position="top-center"
              toastOptions={{
                duration: 4000,
                style: {
                  background: "#363457",
                  color: "#fff",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  borderRadius: "12px",
                  backdropFilter: "blur(10px)",
                },
                success: {
                  iconTheme: {
                    primary: "#98a886",
                    secondary: "#fff",
                  },
                },
                error: {
                  iconTheme: {
                    primary: "#ef4444",
                    secondary: "#fff",
                  },
                },
              }}
            />

            <Routes>
              <Route path="/auth" element={<AuthContainer />} />
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <ChatProvider>
                      <AppContent />
                    </ChatProvider>
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </div>
        </Router>
      </ErrorBoundary>
    </AuthProvider>
  );
}

export default App;
