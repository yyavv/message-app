import express from "express";
import * as MessageController from "../controllers/MessageController.js";
import { authToken } from "../middlewares/authUser.js";
import { checkDirectMessageAccess } from "../middlewares/checkDirectMessageAccess.js";
import { checkGroupMembership } from "../middlewares/checkGroupMembership.js";

const router = express.Router();

// Make auth middleware for all requests
router.use(authToken);

// Send a message
router.post("/send", MessageController.sendMessage);

// Chatlist
router.get("/chatlist", MessageController.getInitialChatList);

// Retrive a private conversation
router.post(
  "/private",
  checkDirectMessageAccess,
  MessageController.getPrivateMessages
);

// Retrieve a group messages
router.post("/group", checkGroupMembership, MessageController.getGroupMessages);

// Delete a message
router.delete("/", MessageController.deleteMessage);

export default router;
