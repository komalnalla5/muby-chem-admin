import { Router } from "express";
import {
  getBusinessUnits,
  getBusinessUnitById,
  createBusinessUnit,
  updateBusinessUnit,
  deleteBusinessUnit,
  getSimilarBusinessUnits,
} from "../controllers/businessUnitController.js";

const router = Router();

router.get("/", getBusinessUnits);
router.get("/similar", getSimilarBusinessUnits); // 
router.get("/:id", getBusinessUnitById);
router.post("/", createBusinessUnit);
router.put("/:id", updateBusinessUnit);
router.delete("/:id", deleteBusinessUnit);

export default router;