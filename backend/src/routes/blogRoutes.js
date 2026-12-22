import { Router } from "express";
import {
  blogList,
  blogDelete,
  createBlog,
  getBlogById,
  updateBlog, 
  getBlogCategories,
} from "../controllers/blogController.js";
import { uploadBlog } from "../middleware/uploadBlog.js";


const router = Router();

router.get("/", blogList);
router.get("/categories", getBlogCategories);  
router.get("/:id", getBlogById);
router.post("/", uploadBlog, createBlog);
router.put("/:id", uploadBlog, updateBlog);
router.delete("/:id", blogDelete);

export default router;  