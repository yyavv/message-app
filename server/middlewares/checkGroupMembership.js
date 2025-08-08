import { client } from "../db.js";

export const checkGroupMembership = async (req, res, next) => {
  const userID = req.user.id;
  const groupID = req.params.groupID || req.body.groupID; // parametlerde veya bodyde

  try {
    const query = `
            SELECT 1
            FROM groupmembers
            WHERE group_id = $1
            AND user_id = $2
            `;
    const result = await client.query(query, [groupID, userID]);

    if (result.rowCount === 0) {
      return res.status(403).json({ error: "Unauthorized access to group." });
    }

    next();
  } catch (error) {
    console.error("Error in checkGroupMembership:", error.message);
    res.status(500).json({ error: "Server error." });
  }
};
