import express from "express";

import { getDashboardStats, verifyDocument } from "../controllers/adminController.js";
import { protectAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/dashboard", protectAdmin, getDashboardStats);
router.patch("/documents/:id/verify", protectAdmin, verifyDocument);

export default router;

