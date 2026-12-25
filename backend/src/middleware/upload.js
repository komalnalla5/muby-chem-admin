import multer from "multer";
import path from "path";
import fs from "fs";

// where images are saved
export const uploadDir =
  process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads", "products");
  // banner images folder
export const bannerDir =
  process.env.BANNER_UPLOAD_DIR || path.join(process.cwd(), "src", "banner-images");
fs.mkdirSync(uploadDir, { recursive: true });
fs.mkdirSync(bannerDir, { recursive: true });

const folderFor = (file) =>
  [
    "product_banner_image",
    "banner_img",
    "pro_banner_img",
    "hero_image",
    "certified_image",
    "apply_image",
    "blog_banner_img",
  ].includes(file.fieldname)
    ? bannerDir
    : uploadDir;

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, folderFor(file)),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const base =
      path
        .basename(file.originalname, path.extname(file.originalname))
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "image";

    const dir = folderFor(file);
    let name;
    do {
      name = `${base}-${Math.floor(1000 + Math.random() * 9000)}${ext}`;
    } while (fs.existsSync(path.join(dir, name)));

    cb(null, name);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 1 * 1024 * 1024 }, // 1 MB
  fileFilter: (req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error("Only JPG, PNG or WebP images are allowed"));
  },
});

// reads two files: "product_img" and "product_banner_image"
export const uploadProductImage = (req, res, next) => {
  upload.fields([
    { name: "product_img", maxCount: 1 },
    { name: "product_banner_image", maxCount: 1 },
  ])(req, res, (err) => {
    if (err) {
      const message =
        err.code === "LIMIT_FILE_SIZE" ? "Image must be under 1 MB" : err.message;
      return res.status(400).json({ success: false, message });
    }
    next();
  });
};

// reads five files: home banner, product banner and the three career images
export const uploadHomeImages = (req, res, next) => {
  upload.fields([
    { name: "banner_img", maxCount: 1 },
    { name: "pro_banner_img", maxCount: 1 },
    { name: "blog_banner_img", maxCount: 1 },
    { name: "hero_image", maxCount: 1 },
    { name: "certified_image", maxCount: 1 },
    { name: "apply_image", maxCount: 1 },
    { name: "event_banner_img", maxCount: 1 },
  ])(req, res, (err) => {
    if (err) {
      const message =
        err.code === "LIMIT_FILE_SIZE" ? "Image must be under 1 MB" : err.message;
      return res.status(400).json({ success: false, message });
    }
    next();
  });
};