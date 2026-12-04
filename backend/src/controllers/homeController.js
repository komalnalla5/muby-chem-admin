import pool from "../config/db.js";
import fs from "fs";
import path from "path";

  // Fetch home settings data
  export const getHomeList = async (req, res) =>{
    try {
      const[rows]= await pool.query(
          `SELECT * from home_settings`
      );
      res.json({ success: true, data: rows });
    } catch (error) {
      console.error("getHomeList error:", error);
      res.status(500).json({ success: false, message: "Failed to fetch data" });
    }
  }

  // Add Home Settings
  const fields = [
    "banner_img_alt_text", "banner_heading", "banner_description",
    "about_us_show",
    "product_heading", "product_sub_heading",
    "market_heading", "market_sub_heading",
    "meta_title", "meta_keyword", "meta_description", "meta_schema", "meta_canonical",
    "muby_chem_expertise", "pro_alt_text", "pro_img_description", "pro_heading",
    "pro_meta_title", "pro_meta_keyword", "pro_meta_description",
    "pro_meta_schema", "pro_meta_canonical",
  ];

  // Add (store) settings data 
  export const createHome = async (req, res) => {
    try {
      const [existing] = await pool.query("SELECT id FROM home_settings LIMIT 1");
      if (existing.length > 0) {
        return res.status(409).json({
          success: false,
          message: "Setting already exists. Please edit it instead.",
        });
      }
      // Images saved by multer
      const banner = req.files?.banner_img?.[0];
      const proBanner = req.files?.pro_banner_img?.[0];

      if (!banner) {
        return res.status(400).json({ success: false, message: "Banner image is required" });
      }
      const row = {
        banner_img: banner.filename,
        pro_banner_img: proBanner ? proBanner.filename : null,
      };

      fields.forEach((f) => {
        const value = req.body[f];
        row[f] = value && value.trim() !== "" ? value : null;
      });

      await pool.query("INSERT INTO home_settings SET ?", row);

      res.status(201).json({ success: true, message: "Setting data saved successfully" });
    } catch (err) {
      console.error("Create home error:", err);
      res.status(500).json({ success: false, message: "Failed to save setting data" });
    }
  };
  
  // Get settings by id for edit
    export const getSettingById = async (req, res) => {
      try {
          const[rows]= await pool.query(
            `SELECT * from home_settings WHERE id = ?`, [req.params.id]
          );
          if (rows.length === 0) {
            return res.status(404).json({ success: false, message: "Setting data not found" });
          }
       res.json({ success: true, data: rows[0] });
      } catch (err) {
        console.error("Get home error:", err);
        res.status(500).json({ success: false, message: "Failed to load setting data" });
      }
    }

    // Update settings data
    export const updateHome = async (req, res) => {
      try {
        const { id } = req.params;
        const [existing] = await pool.query(
          "SELECT banner_img, pro_banner_img FROM home_settings WHERE id = ?",
          [id]
        );
        if (existing.length === 0) {
          return res.status(404).json({ success: false, message: "Setting not found" });
        }
        const row = {};
        fields.forEach((f) => {
          const value = req.body[f];
          row[f] = value && value.trim() !== "" ? value : null;
        });

        if (!row.banner_heading || !row.banner_description) {
          return res.status(400).json({
            success: false,
            message: "Banner heading and description are required",
          });
        }
        
        // replace an image only when a new file was uploaded
        const banner = req.files?.banner_img?.[0];
        const proBanner = req.files?.pro_banner_img?.[0];
        if (banner) row.banner_img = banner.filename;
        if (proBanner) row.pro_banner_img = proBanner.filename;

        // update query
        await pool.query("UPDATE home_settings SET ? WHERE id = ?", [row, id]);

        res.json({ success: true, message: "Setting data updated successfully" });
      } catch (err) {
        console.error("Update home error:", err);
        res.status(500).json({ success: false, message: "Failed to update setting data" });
      }
   };