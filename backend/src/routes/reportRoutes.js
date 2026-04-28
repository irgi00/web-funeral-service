import express from "express";

import { getTransactionReport } from "../controllers/reportController.js";
import { protectAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/transactions", protectAdmin, getTransactionReport);

export default router;
