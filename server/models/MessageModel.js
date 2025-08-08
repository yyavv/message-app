import { client } from "../db.js";

// Mesaj gönder (username ile birlikte)
const sendMessage = async (senderID, receiverID, groupID, message) => {
  try {
    const query = `
      WITH new_message AS (
        INSERT INTO messages (sender_id, receiver_id, group_id, message)
        VALUES ($1, $2, $3, $4)
        RETURNING id, sender_id, receiver_id, group_id, message, sent_at
      )
      SELECT m.*, u.username as sender_username
      FROM new_message m
      LEFT JOIN users u ON m.sender_id = u.id;
    `;
    const values = [senderID, receiverID, groupID, message];
    const res = await client.query(query, values);

    if (res.rows.length === 0) {
      throw new Error("Message creation failed");
    }

    console.log(
      `[MessageModel] Message created successfully with ID: ${res.rows[0].id}`
    );
    return res.rows[0];
  } catch (error) {
    console.error(`[MessageModel] Error in sendMessage: ${error.message}`);
    throw error;
  }
};

// İki kullanıcı arasındaki mesajları al (username ile birlikte)
const getMessagesBetweenUsers = async (userAId, userBId) => {
  try {
    const query = `
      SELECT m.*, u.username as sender_username
      FROM messages m
      LEFT JOIN users u ON m.sender_id = u.id
      WHERE (m.sender_id = $1 AND m.receiver_id = $2)
         OR (m.sender_id = $2 AND m.receiver_id = $1)
      ORDER BY m.sent_at;
    `;
    const res = await client.query(query, [userAId, userBId]);
    return res.rows;
  } catch (error) {
    console.error(
      `[MessageModel] Error fetching user messages: ${error.message}`
    );
    throw error;
  }
};

// Grup mesajlarını al (username ile birlikte)
const getMessagesByGroupID = async (groupID) => {
  try {
    const query = `
      SELECT m.*, u.username as sender_username
      FROM messages m
      LEFT JOIN users u ON m.sender_id = u.id
      WHERE m.group_id = $1
      ORDER BY m.sent_at;
    `;
    const res = await client.query(query, [groupID]);
    return res.rows;
  } catch (error) {
    console.error(
      `[MessageModel] Error fetching group messages: ${error.message}`
    );
    throw error;
  }
};

const deleteMessage = async (userID, messageID) => {
  try {
    const query = `DELETE FROM MESSAGES WHERE SENDER_ID = $1 AND ID = $2 RETURNING *`;
    const res = await client.query(query, [userID, messageID]);

    return res.rows[0];
  } catch (error) {
    console.error(`[MessageModel] Error deleting message: ${error.message}`);
    throw error;
  }
};

const markMessageAsRead = async (userID, messageID) => {
  try {
    const query = `INSERT INTO MESSAGEREADS (USER_ID, MESSAGE_ID) VALUES ($1, $2) RETURNING *`;
    const res = await client.query(query, [userID, messageID]);

    return res.rows[0];
  } catch (error) {
    console.error(
      `[MessageModel] Error marking message read: ${error.message}`
    );
    throw error;
  }
};

const getUserChatList = async (userID) => {
  const query = `
    SELECT DISTINCT
      u.id, u.username, u.email
    FROM messages m
    JOIN users u ON u.id = 
      CASE 
        WHEN m.sender_id = $1 THEN m.receiver_id
        WHEN m.receiver_id = $1 THEN m.sender_id
      END
    WHERE 
      (m.sender_id = $1 OR m.receiver_id = $1)
      AND m.group_id IS NULL
  `;
  const res = await client.query(query, [userID]);
  return res.rows;
};

export {
  sendMessage,
  getMessagesBetweenUsers,
  getMessagesByGroupID,
  deleteMessage,
  markMessageAsRead,
  getUserChatList,
};
