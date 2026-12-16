import { Router } from "express";
import {
  getBusinessUnitOptions,
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
} from "../controllers/careerJobController.js";

const router = Router();

// keep fixed paths ABOVE "/:id" routes when you add edit/delete later
router.get("/business-units", getBusinessUnitOptions);
router.get("/", getJobs);
router.get("/:id", getJobById);
router.post("/", createJob);
router.put("/:id", updateJob);
router.delete("/:id", deleteJob);

export default router;