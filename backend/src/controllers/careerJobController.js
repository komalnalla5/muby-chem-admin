import sanitizeHtml from "sanitize-html";
import pool from "../config/db.js";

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
      li: ["data-list"], // Quill 2 marks bullet / ordered items with this
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", {
        target: "_blank",
        rel: "noopener noreferrer",
      }),
    },
  }).trim();

  // an editor that only has empty tags is treated as empty
  const text = html.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, "").trim();
  return text ? html : null;
};

// dropdown data for the Add Job page
export const getBusinessUnitOptions = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, title FROM business_units
        WHERE status = 1 AND deleted_at IS NULL
        ORDER BY title ASC`
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error("getBusinessUnitOptions error:", err);
    res.status(500).json({ success: false, message: "Failed to fetch business units" });
  }
};

// Jobs LIST
export const getJobs = async (req, res) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 100);
    const offset = (page - 1) * limit;

    // filters
    const search = (req.query.search || "").trim();
    const location = (req.query.location || "").trim();
    const status = String(req.query.status ?? "");

    const where = ["j.deleted_at IS NULL"];
    const params = [];

    if (search) {
      where.push("j.job_title LIKE ?");
      params.push(`%${search}%`);
    }
    if (location) {
      where.push("j.location LIKE ?");
      params.push(`%${location}%`);
    }
    if (status === "1" || status === "0") {
      where.push("j.status = ?");
      params.push(Number(status));
    }

    const whereSql = where.join(" AND ");

    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total FROM career_jobs j WHERE ${whereSql}`,
      params
    );
    const total = countRows[0].total;

    // longtext columns are not needed in the list
    const [rows] = await pool.query(
      `SELECT j.id, j.job_title, j.location, j.shift_timing, j.status,
              j.sort_order, j.created_at,
              b.title AS business_unit
         FROM career_jobs j
         LEFT JOIN business_units b ON b.id = j.business_unit_id
        WHERE ${whereSql}
        ORDER BY j.sort_order ASC, j.id DESC
        LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    res.json({
      success: true,
      data: rows,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    console.error("getJobs error:", err);
    res.status(500).json({ success: false, message: "Failed to fetch jobs" });
  }
};

// Delete job (permanent, the table has no deleted_at column)
export const deleteJob = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ success: false, message: "Invalid job id" });
    }

    const [result] = await pool.query(
      "UPDATE career_jobs SET deleted_at = NOW() WHERE id = ? AND deleted_at IS NULL",
      [id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }

    res.json({ success: true, message: "Job moved to trash" });
  } catch (err) {
    console.error("deleteJob error:", err);
    res.status(500).json({ success: false, message: "Failed to delete job" });
  }
};

export const createJob = async (req, res) => {
  try {
    const body = req.body || {};
    const jobTitle = (body.job_title || "").trim();
    const businessUnitId = Number(body.business_unit_id);
    const status = String(body.status) === "0" ? 0 : 1;
    const sortOrder = Number.isInteger(Number(body.sort_order)) ? Number(body.sort_order) : 0;
    const jobDescription = richText(body.job_description);

    if (!jobTitle) {
      return res.status(400).json({ success: false, message: "Job title is required" });
    }
    if (!Number.isInteger(businessUnitId) || businessUnitId <= 0) {
      return res.status(400).json({ success: false, message: "Please select a business unit" });
    }
    if (!jobDescription) {
      return res.status(400).json({ success: false, message: "Job description is required" });
    }

    // the business unit must exist
   const [units] = await pool.query(
    "SELECT id FROM business_units WHERE id = ? AND deleted_at IS NULL",
      [businessUnitId]
    );
    if (units.length === 0) {
      return res.status(400).json({ success: false, message: "Business unit not found" });
    }

    const [result] = await pool.query(
      `INSERT INTO career_jobs
        (business_unit_id, job_title, location, job_description,
         responsibilities, qualifications, experience, skills,
         technical_knowledge, shift_timing, status, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        businessUnitId,
        jobTitle,
        clean(body.location),
        jobDescription,
        richText(body.responsibilities),
        richText(body.qualifications),
        richText(body.experience),
        richText(body.skills),
        richText(body.technical_knowledge),
        clean(body.shift_timing),
        status,
        sortOrder,
      ]
    );

    res.status(201).json({
      success: true,
      message: "Job created",
      data: { id: result.insertId },
    });
  } catch (err) {
    console.error("createJob error:", err);
    res.status(500).json({ success: false, message: "Failed to create job" });
  }
};

const parseId = (value) => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
};

// Single job (edit + view pages)
export const getJobById = async (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ success: false, message: "Invalid job id" });
    }

    const [rows] = await pool.query(
      `SELECT j.*, b.title AS business_unit
         FROM career_jobs j
         LEFT JOIN business_units b ON b.id = j.business_unit_id
        WHERE j.id = ? AND j.deleted_at IS NULL`,
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }

    res.json({ success: true, data: rows[0] });
  } catch (err) {
    console.error("getJobById error:", err);
    res.status(500).json({ success: false, message: "Failed to fetch job" });
  }
};

export const updateJob = async (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ success: false, message: "Invalid job id" });
    }

    const body = req.body || {};
    const jobTitle = (body.job_title || "").trim();
    const businessUnitId = Number(body.business_unit_id);
    const status = String(body.status) === "0" ? 0 : 1;
    const sortOrder = Number.isInteger(Number(body.sort_order)) ? Number(body.sort_order) : 0;
    const jobDescription = richText(body.job_description);

    if (!jobTitle) {
      return res.status(400).json({ success: false, message: "Job title is required" });
    }
    if (jobTitle.length > 255) {
      return res.status(400).json({ success: false, message: "Job title must be under 255 characters" });
    }
    if (!Number.isInteger(businessUnitId) || businessUnitId <= 0) {
      return res.status(400).json({ success: false, message: "Please select a business unit" });
    }
    if (!jobDescription) {
      return res.status(400).json({ success: false, message: "Job description is required" });
    }

    // the job must exist and not be in the trash
    const [jobs] = await pool.query(
      "SELECT id FROM career_jobs WHERE id = ? AND deleted_at IS NULL",
      [id]
    );
    if (jobs.length === 0) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }

    // the business unit must exist and not be in the trash
    const [units] = await pool.query(
      "SELECT id FROM business_units WHERE id = ? AND deleted_at IS NULL",
      [businessUnitId]
    );
    if (units.length === 0) {
      return res.status(400).json({ success: false, message: "Business unit not found" });
    }

    await pool.query(
      `UPDATE career_jobs SET
          business_unit_id = ?, job_title = ?, location = ?, job_description = ?,
          responsibilities = ?, qualifications = ?, experience = ?, skills = ?,
          technical_knowledge = ?, shift_timing = ?, status = ?, sort_order = ?
        WHERE id = ? AND deleted_at IS NULL`,
      [
        businessUnitId,
        jobTitle,
        clean(body.location),
        jobDescription,
        richText(body.responsibilities),
        richText(body.qualifications),
        richText(body.experience),
        richText(body.skills),
        richText(body.technical_knowledge),
        clean(body.shift_timing),
        status,
        sortOrder,
        id,
      ]
    );

    res.json({ success: true, message: "Job updated" });
  } catch (err) {
    console.error("updateJob error:", err);
    res.status(500).json({ success: false, message: "Failed to update job" });
  }
};