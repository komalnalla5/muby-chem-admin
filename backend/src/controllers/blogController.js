import fs from "fs";
import path from "path";
import pool from "../config/db.js";

export const blogList= async (req, res) => {
    try {
        const[rows]= await pool.query(
            `SELECT * from blogs ORDER BY id DESC`
        );
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error("getBlogError error:", err);
        res.status(500).json({ success: false, message: "Failed to fetch blogs data" });
    }
}

export const blogDelete = async (req, res) => {
  try {
    const { id } = req.params;
    console.log("check id", req.params);
    const [result] = await pool.query(
      "DELETE FROM blogs WHERE id = ?",
      [id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Blog not found" });
    }
    return res.json({ success: true, message: "Blog deleted successfully" });
  } catch (error) {
    console.error("Blog delete error:", error);
    return res.status(500).json({ success: false, message: "Failed to delete blog" });
  }
};

