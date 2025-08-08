import { client } from "../db.js";

// Grup oluştur + üyeleri ekle
const createGroup = async (creatorID, groupName, users) => {
  try {
    const query = `INSERT INTO groups (creator_id, name) VALUES ($1, $2) RETURNING *`;

    const res = await client.query(query, [creatorID, groupName]);
    const groupID = res.rows[0].id;

    const addedMembers = await addGroupMembers(groupID, [creatorID, ...users]);

    return {
      group: res.rows[0],
      members: addedMembers,
    };
  } catch (error) {
    console.error(`[GroupModel] Error creating group: ${error.message}`);
    throw error;
  }
};

// Birden fazla kullanıcıyı gruba ekle
const addGroupMembers = async (groupID, users) => {
  try {
    const added = [];
    for (const userID of users) {
      const result = await addUserToGroup(groupID, userID);
      added.push(result);
    }
    return added;
  } catch (error) {
    console.error(`[GroupModel] Error adding group members: ${error.message}`);
    throw error;
  }
};

// Tek kullanıcıyı gruba ekle
const addUserToGroup = async (groupID, userID) => {
  try {
    const query = `INSERT INTO groupmembers (group_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING *`;

    const res = await client.query(query, [groupID, userID]);
    return res.rows[0];
  } catch (error) {
    console.error(`[GroupModel] Error adding user to group: ${error.message}`);
    throw error;
  }
};

const getUserGroupList = async (userID) => {
  try {
    console.log(`[GroupModel] Getting groups for userID: ${userID}`);
    const query = `
      SELECT G.* 
      FROM GROUPMEMBERS GM 
      JOIN GROUPS G 
      ON G.ID = GM.GROUP_ID 
      WHERE GM.USER_ID = $1
      `;
    const res = await client.query(query, [userID]);
    console.log(`[GroupModel] Found ${res.rows.length} groups:`, res.rows);

    return res.rows;
  } catch (error) {
    console.error(
      `[GroupModel] Error getting groups by user: ${error.message}`
    );
    throw error;
  }
};

const getGroupMembers = async (groupID) => {
  try {
    const query = `
      SELECT u.id, u.username, u.email
      FROM groupmembers gm
      JOIN users u ON gm.user_id = u.id
      WHERE gm.group_id = $1
    `;
    const res = await client.query(query, [groupID]);
    return res.rows;
  } catch (error) {
    console.error(
      `[GroupModel] Error fetching group members: ${error.message}`
    );
    throw error;
  }
};

const removeUserFromGroup = async (groupID, userID) => {
  try {
    const query = `DELETE FROM groupmembers WHERE group_id = $1 AND user_id = $2`;
    await client.query(query, [groupID, userID]);
    return true;
  } catch (error) {
    console.error(
      `[GroupModel] Error removing user from group: ${error.message}`
    );
    throw error;
  }
};

export {
  createGroup,
  addGroupMembers,
  getUserGroupList,
  getGroupMembers,
  removeUserFromGroup,
};
