import express from "express";
import * as UserController from "../controllers/UserController.js";
import { authToken } from "../middlewares/authUser.js";

const router = express.Router();

router.post("/register", UserController.registerUser);
router.post("/login", UserController.loginUser);

// Test token validation
router.get("/validate-token", authToken, UserController.validateToken);

// REQUIRE AUTH
router.get("/", authToken, UserController.getAllUsers);
router.get("/:id", authToken, UserController.getUserById);

export default router;
