import pool from "../config/db.js";
import fs from "fs";
import path from "path";
import { aboutUploadDir } from "../middleware/uploadAbout.js";

// All the API functions

// fetch about us data backend api
export const getAboutUs = async (req, res) => {
  try {
    const [aboutRows] = await pool.query(
      "SELECT * FROM about_us LIMIT 1"
    );
    const [tabRows] = await pool.query(
      "SELECT * FROM about_us_points ORDER BY sort_order ASC"
    );
    const tabs = tabRows.map((t) => ({
      ...t,
      points: typeof t.points === "string" ? JSON.parse(t.points) : t.points || [],
    }));

    return res.status(200).json({
      success: true,
      data: { aboutus: aboutRows[0] || null, tabs },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: "Data not fetched" });
  }
};

//Create about us api 
export const createAboutUs = async (req, res) => {
  try {
    const {
      hero_title,
      hero_img_alt_text,
      intro_content,
      video_url,
      global_reach_text,
      global_reach_img_alt_text,
      why_choose_title,
      status,
      meta_title,
      meta_keyword,
      meta_description,
      meta_schema,
      meta_canonical,
    } = req.body;

    // images come from req.files, not req.body
    const heroFile = req.files?.hero_image?.[0];
    const globalFile = req.files?.global_reach_image?.[0];

    if (!heroFile) {
      return res.status(400).json({ success: false, message: "Banner image is required" });
    }
    if (!globalFile) {
      return res.status(400).json({ success: false, message: "Global image is required" });
    }

    const [existing] = await pool.query("SELECT id FROM about_us LIMIT 1");
    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: "About Us already exists. Please edit it instead.",
      });
    }

    const [result] = await pool.query(
      `INSERT INTO about_us
       (hero_title, hero_image, hero_img_alt_text, intro_content, video_url,
        global_reach_text, global_reach_image, global_reach_img_alt_text,
        why_choose_title, status,
        meta_title, meta_keyword, meta_description, meta_schema, meta_canonical)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        hero_title,
        heroFile.filename,
        hero_img_alt_text,
        intro_content,
        video_url,
        global_reach_text,
        globalFile.filename,
        global_reach_img_alt_text,
        why_choose_title,
        status ?? 1,
        meta_title,
        meta_keyword,
        meta_description,
        meta_schema,
        meta_canonical,
      ]
    );
    return res.status(201).json({
      success: true,
      message: "About Us created successfully",
      id: result.insertId,
    });
  } catch (error) {
    console.error(error); // was console.error(err), which would crash
    return res.status(500).json({ success: false, message: "Create failed" });
  }
};
// Store aboutus points 
export const createAboutTabs = async (req, res) => {
  try {
    const tabs = JSON.parse(req.body.tabs || "[]");
    const files = req.files || [];
    if (tabs.length === 0) {
      return res.status(400).json({ success: false, message: "No tabs to save" });
    }
    if (files.length !== tabs.length) {
      return res.status(400).json({ success: false, message: "Each tab needs an image" });
    }

    for (let i = 0; i < tabs.length; i++) {
      const t = tabs[i];
      if (!t.title_name || !t.title_name.trim()) {
        return res.status(400).json({ success: false, message: `Tab ${i + 1}: title is required` });
      }
      // remove empty points
      const points = (t.points || []).filter((p) => p.trim() !== "");
      await pool.query(
        `INSERT INTO about_us_points
         (title_name, image, img_alt, description, points, point_icon, sort_order, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          t.title_name,
          files[i].filename,
          t.img_alt,
          t.description,
          JSON.stringify(points),
          t.point_icon || "check",
          t.sort_order ?? 0,
          t.status ?? 1,
        ]
      );
    }
    return res.status(201).json({ success: true, message: "Tabs created successfully" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Create failed" });
  }
};

// delete an old image file from the banner folder
const deleteImage = (name) => {
  if (!name) return;
  fs.unlink(path.join(aboutUploadDir, name), () => {});
};

// edit update about-us API
export const updateAboutUs = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query("SELECT * FROM about_us WHERE id = ?", [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "About Us not found" });
    }
    const old = rows[0];
    const {
      hero_title,
      hero_img_alt_text,
      intro_content,
      video_url,
      global_reach_text,
      global_reach_img_alt_text,
      why_choose_title,
      status,
      meta_title,
      meta_keyword,
      meta_description,
      meta_schema,
      meta_canonical,
    } = req.body;

    // new image if uploaded, otherwise keep the old one
    const heroFile = req.files?.hero_image?.[0];
    const globalFile = req.files?.global_reach_image?.[0];
    const hero_image = heroFile ? heroFile.filename : old.hero_image;
    const global_reach_image = globalFile ? globalFile.filename : old.global_reach_image;

    await pool.query(
      `UPDATE about_us SET
         hero_title = ?, hero_image = ?, hero_img_alt_text = ?,
         intro_content = ?, video_url = ?,
         global_reach_text = ?, global_reach_image = ?, global_reach_img_alt_text = ?,
         why_choose_title = ?, status = ?,
         meta_title = ?, meta_keyword = ?, meta_description = ?,
         meta_schema = ?, meta_canonical = ?
       WHERE id = ?`,
      [
        hero_title,
        hero_image,
        hero_img_alt_text,
        intro_content,
        video_url,
        global_reach_text,
        global_reach_image,
        global_reach_img_alt_text,
        why_choose_title,
        status ?? 1,
        meta_title,
        meta_keyword,
        meta_description,
        meta_schema,
        meta_canonical,
        id,
      ]
    );

    // the update worked, so remove the replaced files
    if (heroFile) deleteImage(old.hero_image);
    if (globalFile) deleteImage(old.global_reach_image);
    return res.status(200).json({ success: true, message: "About Us updated successfully" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Update failed" });
  }
};

// edit update one about-us tab
export const updateAboutTab = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query("SELECT * FROM about_us_points WHERE id = ?", [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Tab not found" });
    }
    const old = rows[0];
    const { title_name, img_alt, description, point_icon, sort_order, status } = req.body;

    if (!title_name || !title_name.trim()) {
      return res.status(400).json({ success: false, message: "Title name is required" });
    }

    const points = JSON.parse(req.body.points || "[]").filter((p) => p.trim() !== "");
    const file = req.file;
    const image = file ? file.filename : old.image;

    await pool.query(
      `UPDATE about_us_points SET
         title_name = ?, image = ?, img_alt = ?, description = ?,
         points = ?, point_icon = ?, sort_order = ?, status = ?
       WHERE id = ?`,
      [
        title_name,
        image,
        img_alt,
        description,
        JSON.stringify(points),
        point_icon || "check",
        sort_order ?? 0,
        status ?? 1,
        id,
      ]
    );
    if (file) deleteImage(old.image);
      return res.status(200).json({ success: true, message: "Tab updated successfully" });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: "Update failed" });
    }
};

// Delete one about-us tab
export const deleteAboutTab = async (req, res) => {
    try {
      const { id } = req.params;
      const [rows] = await pool.query("SELECT image FROM about_us_points WHERE id = ?", [id]);
      if (rows.length === 0) {
        return res.status(404).json({ success: false, message: "Tab not found" });
      }
      await pool.query("DELETE FROM about_us_points WHERE id = ?", [id]);
      deleteImage(rows[0].image);
      return res.status(200).json({ success: true, message: "Tab deleted successfully" });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: "Delete failed" });
    }
};

// save Manufacturing Overview (add + edit)
export const saveManufacturing = async (req, res) => {
  try {
    const {
      mfg_banner_img_alt_text,
      mfg_banner_title,
      mfg_description,
      mfg_explore_title,
      mfg_youtube_link,
      mfg_status,
      mfg_meta_title,
      mfg_meta_keyword,
      mfg_meta_description,
      mfg_meta_schema,
      mfg_meta_canonical,
    } = req.body;

    if (!mfg_banner_title || !mfg_banner_title.trim()) {
      return res.status(400).json({ success: false, message: "Banner title is required" });
    }
    const [rows] = await pool.query("SELECT id, mfg_banner_img FROM about_us LIMIT 1");
    const old = rows[0]; 
    const file = req.file;
    if (!file && !old?.mfg_banner_img) {
      return res.status(400).json({ success: false, message: "Banner image is required" });
    }
    const image = file ? file.filename : old.mfg_banner_img;
    const values = [
      image,
      mfg_banner_img_alt_text,
      mfg_banner_title,
      mfg_description,
      mfg_explore_title,
      mfg_youtube_link,
      mfg_status ?? 1,
      mfg_meta_title,
      mfg_meta_keyword,
      mfg_meta_description,
      mfg_meta_schema,
      mfg_meta_canonical,
    ];

    if (!old) {
      await pool.query(
        `INSERT INTO about_us
         (mfg_banner_img, mfg_banner_img_alt_text, mfg_banner_title, mfg_description,
          mfg_explore_title, mfg_youtube_link, mfg_status,
          mfg_meta_title, mfg_meta_keyword, mfg_meta_description,
          mfg_meta_schema, mfg_meta_canonical, mfg_updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
        values
      );
    } else {
      // row exists: update only the mfg_ columns
      await pool.query(
        `UPDATE about_us SET
           mfg_banner_img = ?, mfg_banner_img_alt_text = ?, mfg_banner_title = ?,
           mfg_description = ?, mfg_explore_title = ?, mfg_youtube_link = ?,
           mfg_status = ?, mfg_meta_title = ?, mfg_meta_keyword = ?,
           mfg_meta_description = ?, mfg_meta_schema = ?, mfg_meta_canonical = ?,
           mfg_updated_at = NOW()
         WHERE id = ?`,
        [...values, old.id]
      );
      if (file && old.mfg_banner_img) deleteImage(old.mfg_banner_img);
    }
    return res.status(200).json({ success: true, message: "Manufacturing Overview saved" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Save failed" });
  }
};


export const saveResearchDevelopment = async (req, res) =>{
   try {
    console.log("call1");
     const {
      rnd_banner_img_alt_text,
      rnd_banner_title,
      rnd_description,
      rnd_offer_title,
      rnd_offer_points,
      rnd_status,
      rnd_meta_title,
      rnd_meta_keyword,
      rnd_meta_description,
      rnd_meta_schema,
      rnd_meta_canonical,
    } = req.body;

    if (!rnd_banner_title || !rnd_banner_title.trim()) {
      return res.status(400).json({ success: false, message: "Banner title is required" });
    }
    const [rows] = await pool.query("SELECT id, rnd_banner_img FROM about_us LIMIT 1");
    const old = rows[0]; 
    const file = req.file;
    if (!file && !old?.rnd_banner_img) {
      return res.status(400).json({ success: false, message: "Banner image is required" });
    }
    const image = file ? file.filename : old.rnd_banner_img;
    const values = [
      image,
      rnd_banner_img_alt_text,
      rnd_banner_title,
      rnd_description,
      rnd_offer_title,
      rnd_offer_points,
      rnd_status,
      rnd_meta_title,
      rnd_meta_keyword,
      rnd_meta_description,
      rnd_meta_schema,
      rnd_meta_canonical,
    ];
    if (!old) {
      await pool.query(
        `INSERT INTO about_us
         (rnd_banner_img, rnd_banner_img_alt_text, rnd_banner_title, rnd_description,
          rnd_offer_title, rnd_offer_points, rnd_status,
          rnd_meta_title, rnd_meta_keyword, rnd_meta_description,
          rnd_meta_schema, rnd_meta_canonical, rnd_updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
        values
      );

   }else{
    console.log("call2");
      await pool.query(
        `UPDATE about_us SET
           rnd_banner_img = ?, rnd_banner_img_alt_text = ?, rnd_banner_title = ?,
           rnd_description = ?, rnd_offer_title = ?, rnd_offer_points = ?,
           rnd_status = ?, rnd_meta_title = ?, rnd_meta_keyword = ?,
           rnd_meta_description = ?, rnd_meta_schema = ?, rnd_meta_canonical = ?,
           rnd_updated_at = NOW()
         WHERE id = ?`,
        [...values, old.id]
      );
      if (file && old.mfg_banner_img) deleteImage(old.mfg_banner_img);
   } 
 return res.status(200).json({ success: true, message: "Research and development saved" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Save failed" });
  }
}


// which columns to clear for each section
const SECTION_COLUMNS = {
  company: {
    images: ["hero_image", "global_reach_image"],
    clear: [
      "hero_title", "hero_image", "hero_img_alt_text", "intro_content", "video_url",
      "global_reach_text", "global_reach_image", "global_reach_img_alt_text",
      "why_choose_title", "meta_title", "meta_keyword", "meta_description",
      "meta_schema", "meta_canonical", 
    ],
  },
  mfg: {
    images: ["mfg_banner_img"],
    clear: [
      "mfg_banner_img", "mfg_banner_img_alt_text", "mfg_banner_title", "mfg_description",
      "mfg_explore_title", "mfg_youtube_link", "mfg_meta_title", "mfg_meta_keyword",
      "mfg_meta_description", "mfg_meta_schema", "mfg_meta_canonical", "mfg_updated_at",
    ],
  },
  rnd: {
    images: ["rnd_banner_img"],
    clear: [
      "rnd_banner_img", "rnd_banner_img_alt_text", "rnd_banner_title", "rnd_description",
      "rnd_offer_title", "rnd_offer_points", "rnd_meta_title", "rnd_meta_keyword",
      "rnd_meta_description", "rnd_meta_schema", "rnd_meta_canonical", "rnd_updated_at",
    ],
  },
};

// delete  one section
export const deleteSection = async (req, res) => {
  try {
    const section = SECTION_COLUMNS[req.params.key];
    if (!section) {
      return res.status(400).json({ success: false, message: "Unknown section" });
    }

    const [rows] = await pool.query("SELECT * FROM about_us LIMIT 1");
    const row = rows[0];
    if (!row) {
      return res.status(404).json({ success: false, message: "Nothing to delete" });
    }
    const setClause = section.clear.map((c) => `${c} = NULL`).join(", ");
    await pool.query(`UPDATE about_us SET ${setClause} WHERE id = ?`, [row.id]);
    section.images.forEach((col) => deleteImage(row[col]));
    if (req.params.key === "company") {
      const [tabRows] = await pool.query("SELECT image FROM about_us_points");
      await pool.query("DELETE FROM about_us_points");
      tabRows.forEach((t) => deleteImage(t.image));
    }

    return res.status(200).json({ success: true, message: "Section deleted successfully" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Delete failed" });
  }
};