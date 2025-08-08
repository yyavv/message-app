import { client } from "../db.js";

export const isGroupAdmin = async (req, res, next) => {
  const userID = req.user.id;
  const groupID = req.params.groupID || req.body.groupID;

  if (!groupID) {
    return res.status(400).json({ error: "Group ID is missing." });
  }

  try {
    const query = `SELECT 1 FROM groups
    WHERE id = $1 
    and creator_id = $2`;

    const result = await client.query(query, [groupID, userID]);

    if (result.rowCount === 0) {
      return res
        .status(403)
        .json({ error: "Only the group admin can perform this action." });
    }

    next();
  } catch (error) {
    console.error(
      "[isGroupAdmin] Error checking group admin status:",
      error.message
    );
    return res.status(500).json({ error: "Server error." });
  }
};
