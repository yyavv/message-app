import * as UserModel from "../models/UserModel.js";
import { verifyToken } from "../utils/tokenUtils.js";

export const authToken = async (req, res, next) => {
  try {
    const authHeader = req.headers["authorization"];
    if (!authHeader) {
      return res.status(401).json({ message: "No token available!" });
    }
    const token = authHeader.split(" ")[1];
    if (!token) {
      return res.status(401).json({ message: "No token available!" });
    }

    const decodedToken = verifyToken(token);
    const user = await UserModel.getUserByID(decodedToken.id);

    if (!user) {
      return res.status(401).json({ message: "User not found!" });
    }

    req.user = user;
    next();
  } catch (err) {
    console.error(`Error verifying token in authToken: ${err}`);
    return res.status(401).json({ message: "Invalid or expired token!" });
  }
};
