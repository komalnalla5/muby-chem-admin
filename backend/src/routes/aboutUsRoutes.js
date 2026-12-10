import { Router } from "express";
import { getAboutUs, createAboutUs, createAboutTabs } from "../controllers/aboutUsController.js";
import { uploadAboutImages,uploadTabImages } from "../middleware/uploadAbout.js";

const router = Router();

router.get("/", getAboutUs);
router.post("/", uploadAboutImages, createAboutUs);
router.post("/tabs", uploadTabImages, createAboutTabs);
export default router;