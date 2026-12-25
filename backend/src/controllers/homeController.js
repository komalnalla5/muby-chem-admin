import fs from "fs";
import path from "path";
import pool from "../config/db.js";
import { bannerDir } from "../middleware/upload.js";
import {
  CAREER_IMAGE_FIELDS,
  buildCareerRow,
  saveCareerRow,
} from "./careerPageController.js";

const ALL_IMAGE_FIELDS = ["banner_img", "pro_banner_img", "blog_banner_img", "event_banner_img", ...CAREER_IMAGE_FIELDS];

// delete an image from the banner folder (basename blocks path tricks)
const removeFile = (name) => {
  if (!name) return;
  fs.unlink(path.join(bannerDir, path.basename(name)), () => {});
};

// names of every file multer just saved for this request
const uploadedNames = (files) =>
  ALL_IMAGE_FIELDS.map((f) => files?.[f]?.[0]?.filename).filter(Boolean);

const getCareerRow = async () => {
  const [rows] = await pool.query("SELECT * FROM career_page ORDER BY id ASC LIMIT 1");
  return rows[0] || null;
};

// Fetch home settings data
export const getHomeList = async (req, res) => {
  try {
    const [rows] = await pool.query(`SELECT * from home_settings`);
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error("getHomeList error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch data" });
  }
};

const fields = [
  "banner_img_alt_text", "banner_heading", "banner_description",
  "about_us_show",
  "product_heading", "product_sub_heading",
  "market_heading", "market_sub_heading",
  "meta_title", "meta_keyword", "meta_description", "meta_schema", "meta_canonical",
  "muby_chem_expertise", "pro_alt_text", "pro_img_description", "pro_heading",
  "pro_meta_title", "pro_meta_keyword", "pro_meta_description",
  "pro_meta_schema", "pro_meta_canonical","blog_banner_alt_txt","blog_banner_heading","blog_banner_title","blog_meta_title","blog_meta_keyword","blog_meta_description","blog_meta_schema","blog_meta_canonical",
  "event_banner_heading", "event_banner_sub_heading", "event_meta_title",
  "event_meta_keyword", "event_meta_description", "event_meta_schema", "event_meta_canonical",
];

// Add (store) home + career settings together
export const createHome = async (req, res) => {
  const files = req.files || {};
  const discardUploads = () => uploadedNames(files).forEach(removeFile);
  const reject = (status, message, field) => {
    discardUploads();
    return res.status(status).json({ success: false, message, field });
  };

  let conn;
  let committed = false;
  try {
    const [existing] = await pool.query("SELECT id FROM home_settings LIMIT 1");
    if (existing.length > 0) {
      return reject(409, "Setting already exists. Please edit it instead.");
    }

    const banner = files.banner_img?.[0];
    const proBanner = files.pro_banner_img?.[0];
    const blogBanner = files.blog_banner_img?.[0];
    const eventBanner = files.event_banner_img?.[0];
    if (!banner) return reject(400, "Banner image is required", "image");
    if (!blogBanner) return reject(400, "Blog banner image is required", "blog_image");
    if (!eventBanner) return reject(400, "Event banner image is required", "event_image");
    if (!req.body.event_banner_heading?.trim()) {
      return reject(400, "Event banner heading is required", "event_banner_heading");
    }

    const row = {
      banner_img: banner.filename,
      pro_banner_img: proBanner ? proBanner.filename : null,
      blog_banner_img: blogBanner.filename,
      event_banner_img: eventBanner.filename,
      blog_updated_at: new Date(),

    };
    fields.forEach((f) => {
      const value = req.body[f];
      row[f] = value && value.trim() !== "" ? value : null;
    });

    const existingCareer = await getCareerRow();
    const career = buildCareerRow(req.body, files, existingCareer);
    if (career.error) return reject(400, career.error.message, career.error.field);

    // both tables save, or neither does
    conn = await pool.getConnection();
    await conn.beginTransaction();
    await conn.query("INSERT INTO home_settings SET ?", row);
    await saveCareerRow(conn, career.row, existingCareer);
    await conn.commit();
    committed = true;

    career.replaced.forEach(removeFile);
    res.status(201).json({ success: true, message: "Setting data saved successfully" });
  } catch (err) {
    if (conn && !committed) await conn.rollback().catch(() => {});
    if (!committed) discardUploads();
    console.error("Create home error:", err);
    res.status(500).json({ success: false, message: "Failed to save setting data" });
  } finally {
    if (conn) conn.release();
  }
};

// Get settings by id for edit
export const getSettingById = async (req, res) => {
  try {
    const [rows] = await pool.query(`SELECT * from home_settings WHERE id = ?`, [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Setting data not found" });
    }
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    console.error("Get home error:", err);
    res.status(500).json({ success: false, message: "Failed to load setting data" });
  }
};

// Update home + career settings together
export const updateHome = async (req, res) => {
  const files = req.files || {};
  const discardUploads = () => uploadedNames(files).forEach(removeFile);
  const reject = (status, message, field) => {
    discardUploads();
    return res.status(status).json({ success: false, message, field });
  };

  let conn;
  let committed = false;
  try {
    const { id } = req.params;

    const [existing] = await pool.query(
      "SELECT banner_img, pro_banner_img, blog_banner_img, event_banner_img FROM home_settings WHERE id = ?",
      [id]
    );

    if (existing.length === 0) return reject(404, "Setting not found");

    const row = {};
    fields.forEach((f) => {
      const value = req.body[f];
      row[f] = value && value.trim() !== "" ? value : null;
    });

    if (!row.banner_heading || !row.banner_description) {
      return reject(400, "Banner heading and description are required", "banner_heading");
    }

    // replace an image only when a new file was uploaded
    const replaced = [];
    const banner = files.banner_img?.[0];
    const proBanner = files.pro_banner_img?.[0];
    if (banner) {
      row.banner_img = banner.filename;
      replaced.push(existing[0].banner_img);
    }
    if (proBanner) {
      row.pro_banner_img = proBanner.filename;
      replaced.push(existing[0].pro_banner_img);
    }

     const blogBanner = files.blog_banner_img?.[0];
    if (blogBanner) {
      row.blog_banner_img = blogBanner.filename;
      replaced.push(existing[0].blog_banner_img);
    }

    const eventBanner = files.event_banner_img?.[0];
    if (!row.event_banner_heading) {
      return reject(400, "Event banner heading is required", "event_banner_heading");
    }
    if (!eventBanner && !existing[0].event_banner_img) {
      return reject(400, "Event banner image is required", "event_image");
    }
    if (eventBanner) {
      row.event_banner_img = eventBanner.filename;
      replaced.push(existing[0].event_banner_img);
    }


    row.blog_updated_at = new Date();

    const existingCareer = await getCareerRow();
    const career = buildCareerRow(req.body, files, existingCareer);
    if (career.error) return reject(400, career.error.message, career.error.field);

    conn = await pool.getConnection();
    await conn.beginTransaction();
    await conn.query("UPDATE home_settings SET ? WHERE id = ?", [row, id]);
    await saveCareerRow(conn, career.row, existingCareer);
    await conn.commit();
    committed = true;

    // old files go only after the save worked
    [...replaced, ...career.replaced].forEach(removeFile);
    res.json({ success: true, message: "Setting data updated successfully" });
  } catch (err) {
    if (conn && !committed) await conn.rollback().catch(() => {});
    if (!committed) discardUploads();
    console.error("Update home error:", err);
    res.status(500).json({ success: false, message: "Failed to update setting data" });
  } finally {
    if (conn) conn.release();
  }
};