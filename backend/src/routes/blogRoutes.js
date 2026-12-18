import { Router } from "express";
import {
  blogList,
  blogDelete,

} from "../controllers/blogController.js";

const router = Router();

router.get("/", blogList);
router.delete("/:id", blogDelete);

export default router;