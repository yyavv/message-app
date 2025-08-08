import * as GroupModel from "../models/GroupModel.js";
import { emitToUser } from "../utils/socketUtils.js";

// Yeni grup oluşturur ve üyeleri ekler
const createGroup = async (req, res) => {
  const userID = req.user.id;
  const { groupName, users } = req.body;

  if (!groupName) {
    return res.status(400).json({ error: "Group name is missing." });
  }

  try {
    const result = await GroupModel.createGroup(userID, groupName, users || []);

    if (!result) {
      return res.status(500).json({ error: "Failed to create group." });
    }

    // Notify all group members about the new group
    if (result.members && Array.isArray(result.members)) {
      const groupData = {
        id: result.group.id,
        name: result.group.name,
        type: "group",
      };

      result.members.forEach((member) => {
        emitToUser(member.user_id, "added_to_group", groupData);
      });
    }

    return res.status(201).json({ message: "Group created.", result });
  } catch (error) {
    console.error(`[GroupController] Error creating group: ${error.message}`);
    return res.status(500).json({ error: "Internal server error" });
  }
};

// Var olan bir gruba birden fazla kullanıcı ekler
const addMembers = async (req, res) => {
  const { userIDs, groupID } = req.body;

  if (!userIDs || !groupID) {
    return res.status(400).json({ error: "Required fields are missing." });
  }

  try {
    const result = await GroupModel.addGroupMembers(groupID, userIDs);

    if (!result || result.length === 0) {
      return res.status(400).json({ error: "No users added to the group." });
    }

    return res
      .status(201)
      .json({ message: "Users added to the group.", result });
  } catch (error) {
    console.error(
      `[GroupController] Error adding users to group: ${error.message}`
    );
    return res.status(500).json({ error: "Internal server error" });
  }
};

// Belirli bir grubun üyelerini getirir
const getGroupMembers = async (req, res) => {
  const { groupID } = req.params;

  if (!groupID) {
    return res.status(400).json({ error: "Group ID is required." });
  }

  try {
    const members = await GroupModel.getGroupMembers(groupID);
    return res.status(200).json({ members });
  } catch (error) {
    console.error(
      `[GroupController] Error getting group members: ${error.message}`
    );
    return res.status(500).json({ error: "Internal server error" });
  }
};

// Gruba kayıtlı bir kullanıcıyı gruptan çıkartır
const removeMember = async (req, res) => {
  const { groupID, userID } = req.body;

  if (!groupID || !userID) {
    return res.status(400).json({ error: "Missing groupID or userID." });
  }

  try {
    await GroupModel.removeUserFromGroup(groupID, userID);
    return res.status(200).json({ message: "User removed from group." });
  } catch (error) {
    console.error(
      `[GroupController] Error removing user from group: ${error.message}`
    );
    return res.status(500).json({ error: "Internal server error" });
  }
};

const leaveGroup = async (req, res) => {
  const userID = req.user.id;
  const { groupID } = req.params.groupID || req.body.groupID;

  if (!groupID) {
    return res.status(400).json({ error: "Missing groupID." });
  }

  try {
    await GroupModel.removeUserFromGroup(groupID, userID);
    return res.status(200).json({ message: "User removed from group." });
  } catch (error) {
    console.error(
      `[GroupController] Error removing user from group: ${error.message}`
    );
    return res.status(500).json({ error: "Internal server error" });
  }
};

const getUserGroups = async (req, res) => {
  const userID = req.user.id;

  try {
    console.log("[GroupController] Getting user groups for userID:", userID);
    const groups = await GroupModel.getUserGroupList(userID);
    console.log("[GroupController] User groups result:", groups);
    return res.status(200).json({ data: groups });
  } catch (error) {
    console.error(
      `[GroupController] Error getting user groups: ${error.message}`
    );
    return res.status(500).json({ error: "Internal server error" });
  }
};

export {
  createGroup,
  addMembers,
  getGroupMembers,
  removeMember,
  leaveGroup,
  getUserGroups,
};
