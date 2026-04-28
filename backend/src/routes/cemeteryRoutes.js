import express from "express";

import {
  createCemetery,
  createGravePlot,
  deleteCemetery,
  deleteGravePlot,
  getCemeteries,
  getCemeteryById,
  getNearbyCemeteries,
  updateCemetery,
  updateGravePlot
} from "../controllers/cemeteryController.js";
import { protectAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getCemeteries);
router.get("/nearby", getNearbyCemeteries);
router.get("/:id", getCemeteryById);
router.post("/", protectAdmin, createCemetery);
router.put("/:id", protectAdmin, updateCemetery);
router.delete("/:id", protectAdmin, deleteCemetery);
router.post("/plots", protectAdmin, createGravePlot);
router.put("/plots/:id", protectAdmin, updateGravePlot);
router.delete("/plots/:id", protectAdmin, deleteGravePlot);

export default router;

