import sanitizeHtml from "sanitize-html";
import pool from "../config/db.js";

export const CAREER_IMAGE_FIELDS = ["hero_image", "certified_image", "apply_image"];

// plain text columns and their max length (null = no limit)
const TEXT_FIELDS = {
  hero_title: 255,
  hero_subtitle: 500,
  hero_img_alt_text: 255,
  career_header: 255,
  certified_img_alt_text: 255,
  apply_img_alt_text: 255,
  receiver_email: 255,
  cc_email: 500, 
  meta_title: 255,
  meta_keyword: null,
  meta_description: null,
  meta_schema: null,
  meta_canonical: 500,
};

// the home form already has meta_title etc., so career meta fields arrive as career_meta_title
const bodyKey = (col) => (col.startsWith("meta_") ? `career_${col}` : col);

// error keys the form understands
const errKey = (col) => (col.startsWith("career_") ? col : `career_${col}`);

const clean = (value) => {
  const text = (value ?? "").toString().trim();
  return text === "" ? null : text;
};

// Quill sends html. Keep only safe tags, drop scripts / inline events.
const richText = (value) => {
  const html = sanitizeHtml((value ?? "").toString(), {
    allowedTags: ["p", "br", "strong", "em", "u", "h1", "h2", "h3", "sub", "sup", "ul", "ol", "li", "a"],
    allowedAttributes: {
      a: ["href", "target", "rel"],
      li: ["data-list"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", {
        target: "_blank",
        rel: "noopener noreferrer",
      }),
    },
  }).trim();

  const text = html.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, "").trim();
  return text ? html : null;
};

// Career page settings (single row). Returns data: null when nothing is saved yet
export const getCareerPage = async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM career_page ORDER BY id ASC LIMIT 1"
    );
    res.json({ success: true, data: rows[0] || null });
  } catch (err) {
    console.error("getCareerPage error:", err);
    res.status(500).json({ success: false, message: "Failed to fetch career page settings" });
  }
};

// Validates the request and builds the row. Returns { error } or { row, replaced }.
// replaced = old image files that can be deleted once the save has worked.
export const buildCareerRow = (body, files, existing) => {
  const fail = (col, message) => ({ error: { field: errKey(col), message } });

  const row = {};
  for (const col of Object.keys(TEXT_FIELDS)) {
    row[col] = clean(body[bodyKey(col)]);
  }
  row.career_content = richText(body.career_content);

  if (!row.hero_title) return fail("hero_title", "Career hero title is required");

  for (const [col, max] of Object.entries(TEXT_FIELDS)) {
    if (max && row[col] && row[col].length > max) {
      return fail(col, `Career ${col.replace(/_/g, " ")} must be under ${max} characters`);
    }
  }
  if (row.receiver_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.receiver_email)) {
    return fail("receiver_email", "Receiver email is not valid");
  }
   if (row.cc_email) {
    const list = row.cc_email.split(",").map((e) => e.trim()).filter(Boolean);
    const valid = list.every((e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e));
    if (!valid) return fail("cc_email", "CC email is not valid");
    row.cc_email = list.join(",");
  }
  if (!existing?.hero_image && !files.hero_image?.[0]) {
    return fail("hero_image", "Career hero image is required");
  }

  // replace an image only when a new file was uploaded
  const replaced = [];
  for (const field of CAREER_IMAGE_FIELDS) {
    const file = files[field]?.[0];
    if (file) {
      row[field] = file.filename;
      if (existing?.[field]) replaced.push(existing[field]);
    }
  }

  return { row, replaced };
};

// runs inside the home save transaction
export const saveCareerRow = async (conn, row, existing) => {
  if (existing) {
    await conn.query("UPDATE career_page SET ? WHERE id = ?", [row, existing.id]);
  } else {
    await conn.query("INSERT INTO career_page SET ?", row);
  }
};