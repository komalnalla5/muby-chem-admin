import fs from "fs";
import path from "path";
import pool from "../config/db.js";
import { blogUploadDir } from "../middleware/uploadBlog.js";

// Fetch blogs data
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

// Delete blog data with images from folder
export const blogDelete = async (req, res) => { 
  try {
    const id = Number(req.params.id);
    if (!id) {
      return res.status(400).json({ success: false, message: "Invalid blog id" });
    }
    const [rows] = await pool.query(
      "SELECT blog_banner_img, blog_img, author_img FROM blogs WHERE id = ?",
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Blog not found" });
    }
    await pool.query("DELETE FROM blogs WHERE id = ?", [id]);
    removeFile(rows[0].blog_banner_img);
    removeFile(rows[0].blog_img);
    removeFile(rows[0].author_img);
    res.json({ success: true, message: "Blog deleted successfully" });
  } catch (error) {
    console.error("Blog delete error:", error);
    res.status(500).json({ success: false, message: "Failed to delete blog" });
  }
};

// Create blog page
const makeSlug = (text) =>
  text.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const clean = (value) => {
  const text = (value ?? "").toString().trim();
  return text === "" ? null : text;
};

const removeUploadedFiles = (req) => {
  Object.values(req.files || {})
    .flat()
    .forEach((f) => fs.unlink(f.path, () => {}));
};

export const createBlog = async (req, res) => {
  const body = req.body || {};
  const title = (body.blog_title || "").trim();

  if (!title) {
    removeUploadedFiles(req);
    return res
      .status(400)
      .json({ success: false, message: "Blog title is required" });
  }
  const one = (field) => req.files?.[field]?.[0]?.filename || null;
    
  const slug = makeSlug((body.slug || "").trim() || title);
  const [dup] = await pool.query("SELECT id FROM blogs WHERE slug = ? LIMIT 1", [slug]);
  if (dup.length > 0) {
    removeUploadedFiles(req);
    return res.status(409).json({
      success: false,
      message: `Slug "${slug}" already exists. Please use a different slug.`,
    });
  }

  const fields = {
    blog_banner_img: one("blog_banner_img"),
    blog_banner_alt_text: clean(body.blog_banner_alt_text),
    banner_heading: clean(body.banner_heading),
    author_name: clean(body.author_name),
    author_desegnation: clean(body.author_desegnation),
    author_img: one("author_img"),
    blog_img: one("blog_img"),
    blog_img_alt_text: clean(body.blog_img_alt_text),
    blog_title: title,
    blog_heading: clean(body.blog_heading),
    blog_sub_heading: clean(body.blog_sub_heading),
    description: clean(body.description),
    key_features: clean(body.key_features),
    categories: JSON.stringify(parseCategories(body.categories)),
    slug: makeSlug((body.slug || "").trim() || title),
    status: body.status === "inactive" ? "inactive" : "active",
  };

  try {
    const names = Object.keys(fields);
    const [result] = await pool.query(
      `INSERT INTO blogs (${names.map((n) => `\`${n}\``).join(", ")})
       VALUES (${names.map(() => "?").join(", ")})`,
      Object.values(fields)
    );

    res.status(201).json({
      success: true,
      message: "Blog created",
      data: { id: result.insertId },
    });
  } catch (err) {
    removeUploadedFiles(req);
    if (err.code === "ER_DUP_ENTRY") {
      return res
        .status(409)
        .json({ success: false, message: "A blog with this slug already exists" });
    }
    console.error("createBlog error:", err);
    res.status(500).json({ success: false, message: "Failed to create blog" });
  }
};

// Edit blog fetch single blog data by id API //19/12 for 21/12
export const getBlogById = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) {
      return res.status(400).json({ success: false, message: "Invalid blog id" });
    }
    const [rows] = await pool.query("SELECT * FROM blogs WHERE id = ?", [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Blog not found" });
    }
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    console.error("getBlogById error:", err);
    res.status(500).json({ success: false, message: "Failed to fetch blog" });
  }
};

// Delete one image file from the blog-images folder
const removeFile = (name) => {
  if (name) fs.unlink(path.join(blogUploadDir, path.basename(name)), () => {});
};

// Manage categories
const parseCategories = (raw) => {
  let list = [];
  try {
    const parsed = JSON.parse(raw || "[]");
    if (Array.isArray(parsed)) list = parsed;
  } catch {
    list = [];
  }
  const seen = new Map();
  list.forEach((c) => {
    const name = String(c).trim();
    if (name && !seen.has(name.toLowerCase())) seen.set(name.toLowerCase(), name);
  });
  return [...seen.values()];
};


// UPDATE blog API  //19/12 for 21/12
export const updateBlog = async (req, res) => {
  const id = Number(req.params.id);
  const body = req.body || {};
  const title = (body.blog_title || "").trim();

  if (!id) {
    removeUploadedFiles(req);
    return res.status(400).json({ success: false, message: "Invalid blog id" });
  }
  if (!title) {
    removeUploadedFiles(req);
    return res.status(400).json({ success: false, message: "Blog title is required" });
  }

  try {
    const [rows] = await pool.query("SELECT * FROM blogs WHERE id = ?", [id]);
    if (rows.length === 0) {
      removeUploadedFiles(req);
      return res.status(404).json({ success: false, message: "Blog not found" });
    }
    const old = rows[0];

    // new file > removed > keep old
    const pick = (field, removeFlag, oldName) => {
      const uploaded = req.files?.[field]?.[0]?.filename;
      if (uploaded) return uploaded;
      if (body[removeFlag] === "1") return null;
      return oldName;
    };

    const newBanner = pick("blog_banner_img", "remove_banner", old.blog_banner_img);
    const newBlogImg = pick("blog_img", "remove_blog_img", old.blog_img);
    const newAuthor = pick("author_img", "remove_author_img", old.author_img);
    const slug = makeSlug((body.slug || "").trim() || title);
    const [dup] = await pool.query(
      "SELECT id FROM blogs WHERE slug = ? AND id <> ? LIMIT 1",
      [slug, id]
    );
    if (dup.length > 0) {
      removeUploadedFiles(req);
      return res.status(409).json({
        success: false,
        message: `This already exists. Please use a different slug.`,
      });
    }

    const fields = {
      blog_banner_img: newBanner,
      blog_banner_alt_text: clean(body.blog_banner_alt_text),
      banner_heading: clean(body.banner_heading),
      author_name: clean(body.author_name),
      author_desegnation: clean(body.author_desegnation),
      author_img: newAuthor,
      blog_img: newBlogImg,
      blog_img_alt_text: clean(body.blog_img_alt_text),
      blog_title: title,
      blog_heading: clean(body.blog_heading),
      blog_sub_heading: clean(body.blog_sub_heading),
      description: clean(body.description),
      key_features: clean(body.key_features),
      categories: JSON.stringify(parseCategories(body.categories)),
      slug: makeSlug((body.slug || "").trim() || title),
      status: body.status === "inactive" ? "inactive" : "active",
    };

    const names = Object.keys(fields);
    await pool.query(
      `UPDATE blogs SET ${names.map((n) => `\`${n}\` = ?`).join(", ")} WHERE id = ?`,
      [...Object.values(fields), id]
    );

    // saved OK, now delete replaced or removed old files
    if (old.blog_banner_img && old.blog_banner_img !== newBanner) removeFile(old.blog_banner_img);
    if (old.blog_img && old.blog_img !== newBlogImg) removeFile(old.blog_img);
    if (old.author_img && old.author_img !== newAuthor) removeFile(old.author_img);

    res.json({ success: true, message: "Blog updated" });
  } catch (err) {
    removeUploadedFiles(req);
    if (err.code === "ER_DUP_ENTRY") {
      return res
        .status(409)
        .json({ success: false, message: "A blog with this slug already exists" });
    }
    console.error("updateBlog error:", err);
    res.status(500).json({ success: false, message: "Failed to update blog" });
  }
};


// All categories used in existing blogs (for the dropdown)
export const getBlogCategories = async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT categories FROM blogs WHERE categories IS NOT NULL"
    );
    const seen = new Map();
    rows.forEach((r) => {
      parseCategories(r.categories).forEach((name) => {
        if (!seen.has(name.toLowerCase())) seen.set(name.toLowerCase(), name);
      });
    });
    const data = [...seen.values()].sort((a, b) => a.localeCompare(b));
    res.json({ success: true, data });
  } catch (err) {
    console.error("getBlogCategories error:", err);
    res.status(500).json({ success: false, message: "Failed to fetch categories" });
  }
};
