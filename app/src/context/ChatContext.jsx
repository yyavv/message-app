import React, { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import socketService from "../utils/socket";
import { fetchUserChats, fetchUserGroups } from "../services/api";

const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const { user, token } = useAuth();
  const [chats, setChats] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  // Initialize socket connection and listeners
  useEffect(() => {
    if (!user || !token) return;

    // Connect socket
    socketService.connect(token);

    // Listen for new private messages
    socketService.onPrivateMessage((message) => {
      console.log("Received private message:", message);

      // Update chat list - add new chat if doesn't exist
      setChats((prevChats) => {
        if (!Array.isArray(prevChats)) prevChats = [];

        const existingChatIndex = prevChats.findIndex(
          (chat) =>
            chat.id ===
            (message.sender_id === user.id
              ? message.receiver_id
              : message.sender_id)
        );

        if (existingChatIndex >= 0) {
          // Move existing chat to top
          const updatedChats = [...prevChats];
          const [existingChat] = updatedChats.splice(existingChatIndex, 1);
          return [{ ...existingChat, lastMessage: message }, ...updatedChats];
        } else {
          // Add new chat if sender is not current user
          if (message.sender_id !== user.id && message.sender_username) {
            const newChat = {
              id: message.sender_id,
              username: message.sender_username,
              type: "private",
              lastMessage: message,
            };
            return [newChat, ...prevChats];
          }
        }

        return prevChats;
      });
    });

    // Listen for new group messages
    socketService.onGroupMessage((message) => {
      console.log("Received group message:", message);

      // Update group list
      setGroups((prevGroups) => {
        if (!Array.isArray(prevGroups)) prevGroups = [];

        const existingGroupIndex = prevGroups.findIndex(
          (group) => group.id === message.group_id
        );

        if (existingGroupIndex >= 0) {
          // Move existing group to top
          const updatedGroups = [...prevGroups];
          const [existingGroup] = updatedGroups.splice(existingGroupIndex, 1);
          return [{ ...existingGroup, lastMessage: message }, ...updatedGroups];
        }

        return prevGroups;
      });
    });

    // Listen for when user is added to a group
    socketService.onAddedToGroup((groupData) => {
      console.log("Added to group:", groupData);

      // Add new group to list
      setGroups((prevGroups) => {
        if (!Array.isArray(prevGroups)) prevGroups = [];
        const exists = prevGroups.some((group) => group.id === groupData.id);
        if (!exists) {
          return [groupData, ...prevGroups];
        }
        return prevGroups;
      });
    });

    // Listen for group invitations
    socketService.onGroupInvitation((groupData) => {
      console.log("Received group invitation:", groupData);

      // Add new group to list
      setGroups((prevGroups) => {
        if (!Array.isArray(prevGroups)) prevGroups = [];
        const exists = prevGroups.some((group) => group.id === groupData.id);
        if (!exists) {
          return [groupData, ...prevGroups];
        }
        return prevGroups;
      });
    });

    // Listen for message errors
    socketService.onMessageError((error) => {
      console.error("Socket message error:", error);
    });

    return () => {
      socketService.removeAllListeners();
    };
  }, [user, token]);

  // Load initial chats and groups
  useEffect(() => {
    const loadChats = async () => {
      if (!user) return;

      setLoading(true);
      try {
        console.log("ChatContext: Loading initial chats and groups...");

        const [chatsResponse, groupsResponse] = await Promise.all([
          fetchUserChats(),
          fetchUserGroups(),
        ]);

        console.log("ChatContext: Chats response:", chatsResponse);
        console.log("ChatContext: Groups response:", groupsResponse);
        console.log("ChatContext: Groups response.data:", groupsResponse.data);
        console.log(
          "ChatContext: Is groups data array?",
          Array.isArray(groupsResponse.data)
        );

        // Set the data directly
        setChats(chatsResponse.data || []);
        setGroups(groupsResponse.data || []);

        console.log("ChatContext: Set chats:", chatsResponse.data || []);
        console.log("ChatContext: Set groups:", groupsResponse.data || []);
      } catch (error) {
        console.error("Error loading chats:", error);
        setChats([]);
        setGroups([]);
      } finally {
        setLoading(false);
      }
    };

    loadChats();
  }, [user]);

  const refreshChats = async () => {
    try {
      const [chatsResponse, groupsResponse] = await Promise.all([
        fetchUserChats(),
        fetchUserGroups(),
      ]);

      setChats(chatsResponse.data || []);
      setGroups(groupsResponse.data || []);
    } catch (error) {
      console.error("Error refreshing chats:", error);
    }
  };

  const addNewChat = (chat) => {
    setChats((prevChats) => {
      if (!Array.isArray(prevChats)) prevChats = [];
      const exists = prevChats.some(
        (c) => c.id === chat.id && c.type === chat.type
      );
      if (!exists) {
        return [chat, ...prevChats];
      }
      return prevChats;
    });
  };

  const addNewGroup = (group) => {
    setGroups((prevGroups) => {
      if (!Array.isArray(prevGroups)) prevGroups = [];
      const exists = prevGroups.some((g) => g.id === group.id);
      if (!exists) {
        return [group, ...prevGroups];
      }
      return prevGroups;
    });
  };

  const value = {
    chats,
    groups,
    loading,
    refreshChats,
    addNewChat,
    addNewGroup,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error("useChat must be used within a ChatProvider");
  }
  return context;
};
