import * as MessageModel from "../models/MessageModel.js";
import { getUserGroupList } from "../models/GroupModel.js";

const sendMessage = async (req, res) => {
  try {
    const senderID = req.user.id;
    const { message, receiverID, targetUserID, groupID } = req.body;

    // receiverID veya targetUserID'den birini kullan (frontend uyumluluğu için)
    const actualReceiverID = receiverID || targetUserID;

    console.log(`[MessageController] Received data:`, {
      message,
      receiverID,
      targetUserID,
      actualReceiverID,
      groupID,
      senderID,
    });

    if (!message || (!actualReceiverID && !groupID)) {
      return res
        .status(400)
        .json({ error: "Some required fields are missing." });
    }

    if (actualReceiverID && groupID) {
      return res.status(400).json({
        error: "Both receiverID and groupID cannot be sent at the same time.",
      });
    }

    const result = await MessageModel.sendMessage(
      senderID,
      actualReceiverID,
      groupID,
      message
    );

    res.status(201).json({ success: true, data: result });
  } catch (error) {
    console.error(`[MessageController] Error on sending message: ${error}`);
    res.status(500).json({ error: "Server error." });
  }
};

const getInitialChatList = async (req, res) => {
  try {
    const userID = req.user.id;
    const privateChats = await MessageModel.getUserChatList(userID);
    const groupChats = await getUserGroupList(userID);

    res.status(200).json({ privateChats, groupChats });
  } catch (error) {
    console.error("Initial chat list error:", error.message);
    res.status(500).json({ error: "External server error." });
  }
};

const getPrivateMessages = async (req, res) => {
  try {
    const userID = req.user.id;
    const { targetUserID, otherUserID } = req.body;

    // targetUserID veya otherUserID'den birini kullan
    const actualTargetUserID = targetUserID || otherUserID;

    console.log(`[MessageController] Getting private messages:`, {
      userID,
      targetUserID,
      otherUserID,
      actualTargetUserID,
    });

    if (!actualTargetUserID) {
      return res
        .status(400)
        .json({ error: "Target user information is missing." });
    }

    const messages = await MessageModel.getMessagesBetweenUsers(
      userID,
      actualTargetUserID
    );

    return res.status(200).json({ messages });
  } catch (error) {
    console.error("Error retrieving private messages: ", error.message);
    res.status(500).json({ error: "External server error." });
  }
};

const getGroupMessages = async (req, res) => {
  try {
    const userID = req.user.id;
    const { groupID } = req.body;

    if (!groupID) {
      return res
        .status(400)
        .json({ error: "Target group information is missing." });
    }

    const messages = await MessageModel.getMessagesByGroupID(groupID);

    return res.status(200).json({ messages });
  } catch (error) {
    console.error("Error retrieving private messages: ", error.message);
    res.status(500).json({ error: "External server error." });
  }
};

const deleteMessage = async (req, res) => {
  const userID = req.user.id;
  const { messageID } = req.body;

  if (!messageID) {
    return res.status(400).json({ error: "Message ID is required." });
  }

  try {
    const deleted = await MessageModel.deleteMessage(userID, messageID);

    if (!deleted) {
      return res
        .status(404)
        .json({ error: "Message not found or not authorized." });
    }

    return res.status(200).json({ success: true, deleted });
  } catch (error) {
    return res.status(500).json({ error: "Internal server error." });
  }
};

export {
  sendMessage,
  getInitialChatList,
  getPrivateMessages,
  getGroupMessages,
  deleteMessage,
};
