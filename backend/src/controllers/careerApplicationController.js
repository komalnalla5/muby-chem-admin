import fs from "fs/promises";
import path from "path";
import pool from "../config/db.js";
import { resumeDir } from "../config/resumeDir.js";

// position in this array = the value stored in the `status` column
const STATUSES = ["new", "reviewed", "shortlisted", "hold", "rejected"];

const statusSql = (alias) =>
  `CASE ${alias}.status
     WHEN 0 THEN 'new' WHEN 1 THEN 'reviewed'
     WHEN 2 THEN 'shortlisted' WHEN 3 THEN 'hold'
     WHEN 4 THEN 'rejected'
     ELSE 'new' END`;

// deletes a resume from disk (never leaves the resume folder)
const removeResumeFile = async (resumePath) => {
  if (!resumePath) return;
  const root = path.resolve(resumeDir);
  const full = path.resolve(root, resumePath);
  if (!full.startsWith(root + path.sep)) return;
  try {
    await fs.unlink(full);
  } catch (err) {
    if (err.code !== "ENOENT") console.error("Resume delete error:", err);
  }
};

const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v);

const parseId = (value) => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
};

// Applications LIST
export const getApplications = async (req, res) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 100);
    const offset = (page - 1) * limit;

    // filters
    const search = (req.query.search || "").trim();
    const position = (req.query.position || "").trim();
    const statusIndex = STATUSES.indexOf((req.query.status || "").trim());
    const dateFrom = (req.query.date_from || "").trim();
    const dateTo = (req.query.date_to || "").trim();

    const where = ["1=1"];
    const params = [];

    if (search) {
      where.push("(a.full_name LIKE ? OR a.email LIKE ? OR a.phone LIKE ?)");
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    if (position) {
      where.push("j.job_title LIKE ?");
      params.push(`%${position}%`);
    }
    if (statusIndex >= 0) {
      where.push("a.status = ?");
      params.push(statusIndex);
    }
    if (isDate(dateFrom)) {
      where.push("a.created_at >= ?");
      params.push(`${dateFrom} 00:00:00`);
    }
    if (isDate(dateTo)) {
      where.push("a.created_at < DATE_ADD(?, INTERVAL 1 DAY)");
      params.push(dateTo);
    }

    const whereSql = where.join(" AND ");

    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total
         FROM career_applications a
         LEFT JOIN career_jobs j ON j.id = a.job_id
        WHERE ${whereSql}`,
      params
    );
    const total = countRows[0].total;

    const [rows] = await pool.query(
      `SELECT a.id, a.job_id,
              j.job_title AS position_title,
              a.full_name AS name,
              a.email, a.phone, a.city, a.country,
              ${statusSql("a")} AS application_status,
              a.created_at,
              (SELECT COUNT(*) FROM career_applications o
                WHERE o.email = a.email AND o.id <> a.id) AS other_count
         FROM career_applications a
         LEFT JOIN career_jobs j ON j.id = a.job_id
        WHERE ${whereSql}
        ORDER BY a.id DESC
        LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    res.json({
      success: true,
      data: rows,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    console.error("getApplications error:", err);
    res.status(500).json({ success: false, message: "Failed to fetch applications" });
  }
};

// Single application (view page) + other applications from the same email
export const getApplicationById = async (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ success: false, message: "Invalid application id" });
    }

      const [rows] = await pool.query(
      `SELECT a.id, a.job_id,
              j.job_title AS position_title,
              a.full_name AS name,
              a.email, a.phone, a.city, a.country,
              a.resume_path,
              SUBSTRING_INDEX(a.resume_path, '/', -1) AS resume_original_name,
              a.message,
              a.hold_reason,
              a.shortlisted_date,
              ${statusSql("a")} AS application_status,
              a.created_at, a.updated_at
         FROM career_applications a
         LEFT JOIN career_jobs j ON j.id = a.job_id
        WHERE a.id = ?`,
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Application not found" });
    }
    const application = rows[0];

    // other (non-deleted) applications with the same email
    const [others] = await pool.query(
      `SELECT o.id,
              j.job_title AS position_title,
              ${statusSql("o")} AS application_status,
              o.created_at
         FROM career_applications o
         LEFT JOIN career_jobs j ON j.id = o.job_id
          WHERE o.email = ? AND o.id <> ?
        ORDER BY o.created_at DESC`,
      [application.email, id]
    );

     console.log("application",application)
    res.json({ success: true, data: { ...application, others } });
  } catch (err) {
    console.error("getApplicationById error:", err);
    res.status(500).json({ success: false, message: "Failed to fetch application" });
  }
};

// Change status (new / reviewed / shortlisted / Hold / rejected)
// Change status. Hold needs a reason; Shortlisted stores the date.
export const updateApplicationStatus = async (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ success: false, message: "Invalid application id" });
    }

    const status = (req.body?.application_status || "").trim();
    const statusIndex = STATUSES.indexOf(status);
    if (statusIndex < 0) {
      return res.status(400).json({ success: false, message: "Invalid status" });
    }

    let sql;
    let params;

    if (status === "hold") {
      const reason = (req.body?.hold_reason || "").trim();
      if (!reason) {
        return res.status(400).json({ success: false, message: "Hold reason is required" });
      }
      if (reason.length > 500) {
        return res.status(400).json({ success: false, message: "Hold reason is too long (max 500)" });
      }
      // shortlisted_date is kept, so admin can see the person was shortlisted before hold
      sql = "UPDATE career_applications SET status = ?, hold_reason = ? WHERE id = ?";
      params = [statusIndex, reason, id];
    } else if (status === "shortlisted") {
      // COALESCE keeps the first shortlist date if it was already set (e.g. hold -> shortlisted)
      sql = `UPDATE career_applications
                SET status = ?, hold_reason = NULL,
                    shortlisted_date = COALESCE(shortlisted_date, NOW())
              WHERE id = ?`;
      params = [statusIndex, id];
    } else {
      sql = `UPDATE career_applications
                SET status = ?, hold_reason = NULL, shortlisted_date = NULL
              WHERE id = ?`;
      params = [statusIndex, id];
    }

    const [result] = await pool.query(sql, params);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Application not found" });
    }

    const [rows] = await pool.query(
      `SELECT ${statusSql("a")} AS application_status,
              a.hold_reason, a.shortlisted_date, a.updated_at
         FROM career_applications a WHERE a.id = ?`,
      [id]
    );

    res.json({ success: true, message: "Status updated", data: rows[0] });
  } catch (err) {
    console.error("updateApplicationStatus error:", err);
    res.status(500).json({ success: false, message: "Failed to update status" });
  }
};

// Permanent delete (row + resume file)
export const deleteApplication = async (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ success: false, message: "Invalid application id" });
    }

    const [found] = await pool.query(
      "SELECT resume_path FROM career_applications WHERE id = ?",
      [id]
    );
    if (found.length === 0) {
      return res.status(404).json({ success: false, message: "Application not found" });
    }
    const resumePath = found[0].resume_path;

    await pool.query("DELETE FROM career_applications WHERE id = ?", [id]);

    // delete the file only if no other application uses the same file
    if (resumePath) {
      const [still] = await pool.query(
        "SELECT COUNT(*) AS cnt FROM career_applications WHERE resume_path = ?",
        [resumePath]
      );
      if (still[0].cnt === 0) await removeResumeFile(resumePath);
    }

    res.json({ success: true, message: "Application deleted permanently" });
  } catch (err) {
    console.error("deleteApplication error:", err);
    res.status(500).json({ success: false, message: "Failed to delete application" });
  }
};

// Number of applications still marked "new" (status 0)
export const getNewApplicationCount = async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT COUNT(*) AS total FROM career_applications WHERE status = 0"
    );
    res.json({ success: true, data: { count: rows[0].total } });
  } catch (err) {
    console.error("getNewApplicationCount error:", err);
    res.status(500).json({ success: false, message: "Failed to fetch count" });
  }
};