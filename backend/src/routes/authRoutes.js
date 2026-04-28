import express from "express";

import {
  getAdminProfile,
  getUserProfile,
  loginAdmin,
  loginUser,
  registerUser
} from "../controllers/authController.js";
import { protectAdmin, protectUser } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/admin/login", loginAdmin);
router.get("/me", protectUser, getUserProfile);
router.get("/admin/me", protectAdmin, getAdminProfile);

export default router;

