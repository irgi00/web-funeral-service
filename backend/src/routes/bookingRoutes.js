import express from "express";

import {
  createBooking,
  getAllBookings,
  getBookingDetail,
  getUserBookings,
  trackBooking,
  updateBookingStatus,
  uploadBookingDocument
} from "../controllers/bookingController.js";
import { protectAdmin, protectUser } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/track/:booking_code", trackBooking);
router.get("/mine", protectUser, getUserBookings);
router.get("/admin/all", protectAdmin, getAllBookings);
router.get("/:id", getBookingDetail);
router.post("/", protectUser, createBooking);
router.post("/:id/documents", protectUser, upload.single("document"), uploadBookingDocument);
router.patch("/:id/status", protectAdmin, updateBookingStatus);

export default router;

