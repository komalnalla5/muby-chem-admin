import { Router } from "express";
import {
  getApplications,
  getApplicationById,
  updateApplicationStatus,
  deleteApplication,
  getNewApplicationCount,
} from "../controllers/careerApplicationController.js";

const router = Router();

router.get("/new-count", getNewApplicationCount); 
router.get("/", getApplications);
router.get("/:id", getApplicationById);
router.patch("/:id/status", updateApplicationStatus);
router.delete("/:id", deleteApplication);

export default router;