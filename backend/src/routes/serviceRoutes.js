import express from "express";

import {
  createFuneralService,
  deleteFuneralService,
  getFuneralServices,
  updateFuneralService
} from "../controllers/serviceController.js";
import { protectAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getFuneralServices);
router.post("/", protectAdmin, createFuneralService);
router.put("/:id", protectAdmin, updateFuneralService);
router.delete("/:id", protectAdmin, deleteFuneralService);

export default router;

