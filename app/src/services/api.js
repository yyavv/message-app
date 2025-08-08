import axios from "axios";

// Dynamic API base URL - will use the same host as frontend
const API_BASE_URL =
  window.location.hostname === "localhost"
    ? "http://localhost:3000"
    : `http://${window.location.hostname}:3000`;

console.log("API Base URL:", API_BASE_URL);

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Only redirect if this is not a validateToken request
      if (!error.config?.url?.includes("validate-token")) {
        localStorage.removeItem("token");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("user");
        window.location.href = "/auth";
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (userData) => api.post("/user/register", userData),
  login: (credentials) => api.post("/user/login", credentials),
  validateToken: () => api.get("/user/validate-token"),
};

// User API
export const userAPI = {
  getAllUsers: () => api.get("/user/"),
  getUserById: (id) => api.get(`/user/${id}`),
};

// Message API
export const messageAPI = {
  sendMessage: (messageData) =>
    api.post("/message/send", {
      message: messageData.message,
      receiverID: messageData.receiverId,
      groupID: messageData.groupId,
    }),
  getChatList: () => api.get("/message/chatlist"),
  getInitialChatList: () => api.get("/message/chatlist"),
  getPrivateMessages: (userId) =>
    api.post("/message/private", { targetUserID: userId }),
  getGroupMessages: (groupId) =>
    api.post("/message/group", { groupID: groupId }),
  deleteMessage: (messageId) =>
    api.delete("/message/", { data: { messageID: messageId } }),
};

// Group API
export const groupAPI = {
  createGroup: (groupData) => api.post("/group/create-group", groupData),
  addMember: (memberData) => api.post("/group/add-member", memberData),
  removeMember: (memberData) =>
    api.delete("/group/remove-member", { data: memberData }),
  leaveGroup: (groupId) => api.delete("/group/leave", { data: { groupId } }),
  getMembers: (groupId) => api.get(`/group/members?groupId=${groupId}`),
};

// Helper functions for ChatContext
export const fetchUserChats = async () => {
  const response = await messageAPI.getChatList();
  // Return privateChats from the response
  return { data: response.data?.privateChats || [] };
};
export const fetchUserGroups = () => api.get("/group/user-groups");

export default api;
