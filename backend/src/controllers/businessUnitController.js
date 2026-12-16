import pool from "../config/db.js";

const clean = (value) => {
  const text = (value ?? "").toString().trim();
  return text === "" ? null : text;
};

const parseId = (value) => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
};

// title must be unique among NON-deleted units
// (case-insensitive because of utf8mb4_unicode_ci)
const titleExists = async (title, ignoreId = 0) => {
  const [rows] = await pool.query(
    "SELECT id FROM business_units WHERE title = ? AND id <> ? AND deleted_at IS NULL",
    [title, ignoreId]
  );
  return rows.length > 0;
};

// Listing API. Optional ?status=1 returns only active units (for dropdowns)
export const getBusinessUnits = async (req, res) => {
  try {
    const search = (req.query.search || "").trim();
    const onlyStatus = req.query.status === "1" || req.query.status === "0";

    const where = ["b.deleted_at IS NULL"];
    const params = [];

    if (search) {
      where.push("b.title LIKE ?");
      params.push(`%${search}%`);
    }
    if (onlyStatus) {
      where.push("b.status = ?");
      params.push(Number(req.query.status));
    }

    const [rows] = await pool.query(
      `SELECT b.id, b.title, b.description, b.status, b.created_at, b.updated_at,
        (SELECT COUNT(*) FROM career_jobs j
          WHERE j.business_unit_id = b.id AND j.deleted_at IS NULL) AS job_count
       FROM business_units b
       WHERE ${where.join(" AND ")}
       ORDER BY b.id DESC`,
      params
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error("getBusinessUnits error:", err);
    res.status(500).json({ success: false, message: "Failed to fetch business units" });
  }
};
// Single record (edit page)
export const getBusinessUnitById = async (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ success: false, message: "Invalid business unit id" });
    }

    const [rows] = await pool.query(
      "SELECT id, title, description, status FROM business_units WHERE id = ? AND deleted_at IS NULL",
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Business unit not found" });
    }

    res.json({ success: true, data: rows[0] });
  } catch (err) {
    console.error("getBusinessUnitById error:", err);
    res.status(500).json({ success: false, message: "Failed to fetch business unit" });
  }
};

export const createBusinessUnit = async (req, res) => {
  try {
    const body = req.body || {};
    const title = (body.title || "").trim();
    const status = String(body.status) === "0" ? 0 : 1;

    if (!title) {
      return res.status(400).json({ success: false, message: "Title is required" });
    }
    if (title.length > 255) {
      return res.status(400).json({ success: false, message: "Title must be under 255 characters" });
    }
    if (await titleExists(title)) {
      return res.status(409).json({ success: false, message: "A business unit with this title already exists" });
    }

    const [result] = await pool.query(
      "INSERT INTO business_units (title, description, status) VALUES (?, ?, ?)",
      [title, clean(body.description), status]
    );

    res.status(201).json({
      success: true,
      message: "Business unit created",
      data: { id: result.insertId },
    });
  } catch (err) {
    console.error("createBusinessUnit error:", err);
    res.status(500).json({ success: false, message: "Failed to create business unit" });
  }
};

export const updateBusinessUnit = async (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ success: false, message: "Invalid business unit id" });
    }

    const body = req.body || {};
    const title = (body.title || "").trim();
    const status = String(body.status) === "0" ? 0 : 1;

    if (!title) {
      return res.status(400).json({ success: false, message: "Title is required" });
    }
    if (title.length > 255) {
      return res.status(400).json({ success: false, message: "Title must be under 255 characters" });
    }

    const [existing] = await pool.query(
      "SELECT id FROM business_units WHERE id = ? AND deleted_at IS NULL",
      [id]
    );
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: "Business unit not found" });
    }
    if (await titleExists(title, id)) {
      return res.status(409).json({ success: false, message: "A business unit with this title already exists" });
    }

    await pool.query(
      "UPDATE business_units SET title = ?, description = ?, status = ? WHERE id = ? AND deleted_at IS NULL",
      [title, clean(body.description), status, id]
    );

    res.json({ success: true, message: "Business unit updated" });
  } catch (err) {
    console.error("updateBusinessUnit error:", err);
    res.status(500).json({ success: false, message: "Failed to update business unit" });
  }
};

// Soft delete
export const deleteBusinessUnit = async (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ success: false, message: "Invalid business unit id" });
    }

    const [rows] = await pool.query(
      "SELECT id FROM business_units WHERE id = ? AND deleted_at IS NULL",
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Business unit not found" });
    }

    // only live (non-deleted) jobs block the delete
    const [jobs] = await pool.query(
      "SELECT COUNT(*) AS total FROM career_jobs WHERE business_unit_id = ? AND deleted_at IS NULL",
      [id]
    );
    if (jobs[0].total > 0) {
      return res.status(409).json({
        success: false,
        message:
          "This business unit has jobs, so you can't delete it. Delete those jobs first, or set the unit to Inactive.",
      });
    }

    await pool.query(
      "UPDATE business_units SET deleted_at = NOW() WHERE id = ? AND deleted_at IS NULL",
      [id]
    );
    res.json({ success: true, message: "Business unit moved to trash" });
  } catch (err) {
    console.error("deleteBusinessUnit error:", err);
    res.status(500).json({ success: false, message: "Failed to delete business unit" });
  }
};

// Live suggestion: find units whose title is the same as / contains / is contained in the typed title
export const getSimilarBusinessUnits = async (req, res) => {
  try {
    const title = (req.query.title || "").trim();
    const ignoreId = parseId(req.query.excludeId) || 0;

    if (title.length < 3) {
      return res.json({ success: true, data: { exact: null, similar: [] } });
    }

    // escape LIKE wildcards in the user's input
    const escaped = title.replace(/[\\%_]/g, "\\$&");

    const [rows] = await pool.query(
      `SELECT id, title FROM business_units
       WHERE deleted_at IS NULL
         AND id <> ?
         AND (
           title LIKE ?                              -- existing title contains typed text
           OR ? LIKE CONCAT('%', REPLACE(REPLACE(REPLACE(title, '\\\\', '\\\\\\\\'), '%', '\\\\%'), '_', '\\\\_'), '%')  -- typed text contains existing title
         )
       ORDER BY title
       LIMIT 5`,
      [ignoreId, `%${escaped}%`, title]
    );

    const exact =
      rows.find((r) => r.title.toLowerCase() === title.toLowerCase()) || null;
    const similar = rows.filter((r) => r !== exact);

    res.json({ success: true, data: { exact, similar } });
  } catch (err) {
    console.error("getSimilarBusinessUnits error:", err);
    res.status(500).json({ success: false, message: "Failed to check similar business units" });
  }
};