import { Router } from "express";
import {
  getBusinessUnitOptions,
  getLocationOptions,
  getSortOrderSuggestions,
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
} from "../controllers/careerJobController.js";

const router = Router();

// keep fixed paths ABOVE "/:id" routes when you add edit/delete later
router.get("/business-units", getBusinessUnitOptions);
router.get("/locations", getLocationOptions);
router.get("/sort-order-suggestions", getSortOrderSuggestions);
router.get("/", getJobs);
router.get("/:id", getJobById);
router.post("/", createJob);
router.put("/:id", updateJob);
router.delete("/:id", deleteJob);

export default router;