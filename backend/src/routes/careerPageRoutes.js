import { Router } from "express";
import { getCareerPage } from "../controllers/careerPageController.js";

const router = Router();

router.get("/", getCareerPage);

export default router;