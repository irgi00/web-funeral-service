import express from "express";

import { createPayment, getPayments, verifyPayment } from "../controllers/paymentController.js";
import { protectAdmin, protectUser } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/", protectAdmin, getPayments);
router.post("/", protectUser, upload.single("proof"), createPayment);
router.patch("/:id/verify", protectAdmin, verifyPayment);

export default router;

