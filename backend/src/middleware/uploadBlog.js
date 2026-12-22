import "dotenv/config";
import multer from "multer";
import path from "path";
import fs from "fs";


console.log("ENV value:", process.env.VITE_BLOG_IMAGE_URL);

export const blogUploadDir = path.resolve(
  process.env.VITE_BLOG_IMAGE_URL || "src/blog-images"
);

fs.mkdirSync(blogUploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, blogUploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const base = path
      .basename(file.originalname, ext)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}-${base}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (/^image\/(jpeg|png|webp)$/.test(file.mimetype)) return cb(null, true);
  cb(new Error("Only JPG, PNG, WEBP images are allowed"));
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 1 * 1024 * 1024 },
});

export const blogUploadFields = upload.fields([
  { name: "blog_banner_img", maxCount: 1 },
  { name: "author_img", maxCount: 1 },
  { name: "blog_img", maxCount: 1 },
]);

// wrapper so multer errors return JSON instead of crashing
export const uploadBlog = (req, res, next) => {
  blogUploadFields(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    next();
  });
};