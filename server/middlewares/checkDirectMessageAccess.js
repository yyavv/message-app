import { client } from "../db.js";

export const checkDirectMessageAccess = async (req, res, next) => {
  const userID = req.user.id;
  const otherUserID =
    req.params.otherUserID || req.body.otherUserID || req.body.targetUserID;

  if (!otherUserID) {
    return res.status(400).json({ error: "Invalid user ID." });
  }

  if (userID === otherUserID) return next();
  next();
};
