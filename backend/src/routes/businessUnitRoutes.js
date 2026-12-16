import { Router } from "express";
import {
  getBusinessUnits,
  getBusinessUnitById,
  createBusinessUnit,
  updateBusinessUnit,
  deleteBusinessUnit,
} from "../controllers/businessUnitController.js";

const router = Router();

router.get("/", getBusinessUnits);
router.get("/:id", getBusinessUnitById);
router.post("/", createBusinessUnit);
router.put("/:id", updateBusinessUnit);
router.delete("/:id", deleteBusinessUnit);

export default router;