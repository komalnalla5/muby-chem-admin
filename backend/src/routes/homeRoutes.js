import { Router } from "express";
import {
  getHomeList,
  createHome,
  getSettingById,
  updateHome,
} from "../controllers/homeController.js";
import { uploadHomeImages } from "../middleware/upload.js";

const router = Router();

router.get("/", getHomeList);
router.post("/", uploadHomeImages, createHome);
router.get("/:id", getSettingById);
router.put("/:id", uploadHomeImages, updateHome);





export default router;