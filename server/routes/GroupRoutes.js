import * as GroupController from "../controllers/GroupController.js";
import { checkGroupMembership } from "../middlewares/checkGroupMembership.js";
import { authToken } from "../middlewares/authUser.js";
import { isGroupAdmin } from "../middlewares/isGroupAdmin.js";
import express from "express";

const router = express.Router();

router.use(authToken);

router.post("/create-group", GroupController.createGroup);

router.post("/add-member", checkGroupMembership, GroupController.addMembers);
router.delete("/remove-member", isGroupAdmin, GroupController.removeMember);
router.delete("/leave", GroupController.removeMember);

router.get("/members", checkGroupMembership, GroupController.getGroupMembers);
router.get("/user-groups", GroupController.getUserGroups);

export default router;
