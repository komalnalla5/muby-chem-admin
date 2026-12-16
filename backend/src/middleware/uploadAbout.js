import multer from "multer";
import path from "path";
import fs from "fs";


// Multer upload functions. Saves images to BANNER_UPLOAD_DIR.
export const aboutUploadDir =
  process.env.BANNER_UPLOAD_DIR || path.join(process.cwd(), "uploads", "banners");
fs.mkdirSync(aboutUploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, aboutUploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const base =
      path
        .basename(file.originalname, path.extname(file.originalname))
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "image";

    let name;
    do {
      name = `${base}-${Math.floor(1000 + Math.random() * 9000)}${ext}`;
    } while (fs.existsSync(path.join(aboutUploadDir, name)));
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

// reads two files: hero_image and global_reach_image
export const uploadAboutImages = (req, res, next) => {
  upload.fields([
    { name: "hero_image", maxCount: 1 },
    { name: "global_reach_image", maxCount: 1 },
  ])(req, res, (err) => {
    if (err) {
      const message =
        err.code === "LIMIT_FILE_SIZE" ? "Image must be under 1 MB" : err.message;
      return res.status(400).json({ success: false, message });
    }
    next();
  });
};

// Reads many files from the field "tab_images"
export const uploadTabImages = (req, res, next) => {
  upload.array("tab_images", 20)(req, res, (err) => {
    if (err) {
      const message =
        err.code === "LIMIT_FILE_SIZE" ? "Image must be under 1 MB" : err.message;
      return res.status(400).json({ success: false, message });
    }
    next();
  });
};

// reads one file from the field "tab_image"
export const uploadTabImage = (req, res, next) => {
  upload.single("tab_image")(req, res, (err) => {
    if (err) {
      const message =
        err.code === "LIMIT_FILE_SIZE" ? "Image must be under 1 MB" : err.message;
      return res.status(400).json({ success: false, message });
    }
    next();
  });
};

// reads one file from the field "mfg_banner_img"
export const uploadMfgImage = (req, res, next) => {
  upload.single("mfg_banner_img")(req, res, (err) => {
    if (err) {
      const message =
        err.code === "LIMIT_FILE_SIZE" ? "Image must be under 1 MB" : err.message;
      return res.status(400).json({ success: false, message });
    }
    next();
  });
};


export const uploadRdImage = (req, res, next) => {
  console.log("multer calling", req.rnd_banner_img);
  
  upload.single("rnd_banner_img")(req, res, (err) => {
    if (err) {
      const message =
        err.code === "LIMIT_FILE_SIZE" ? "Image must be under 1 MB" : err.message;
      return res.status(400).json({ success: false, message });
    }
    next();
  });
};