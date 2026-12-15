import { Router } from "express";
import { getAboutUs, createAboutUs, createAboutTabs, updateAboutUs, updateAboutTab, deleteAboutTab, saveManufacturing,deleteSection,saveResearchDevelopment,
 } from "../controllers/aboutUsController.js";
import { uploadAboutImages, uploadTabImages, uploadTabImage, uploadMfgImage, uploadRdImage,
 } from "../middleware/uploadAbout.js";
 

const router = Router();

router.get("/", getAboutUs);
router.post("/", uploadAboutImages, createAboutUs);
router.post("/tabs", uploadTabImages, createAboutTabs);
router.put("/:id", uploadAboutImages, updateAboutUs);
router.put("/tabs/:id", uploadTabImage, updateAboutTab);
router.delete("/tabs/:id", deleteAboutTab);
router.post("/manufacturing", uploadMfgImage, saveManufacturing);
router.post("/researchsave", uploadRdImage, saveResearchDevelopment);
router.delete("/section/:key", deleteSection);

export default router;