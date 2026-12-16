import pool from "../config/db.js";

// position in this array = the value stored in the `status` column
const STATUSES = ["new", "reviewed", "shortlisted", "rejected"];

// turns the numeric status into text, so the frontend gets "new", "reviewed", ...
const statusSql = (alias) =>
  `CASE ${alias}.status
     WHEN 0 THEN 'new' WHEN 1 THEN 'reviewed'
     WHEN 2 THEN 'shortlisted' WHEN 3 THEN 'rejected'
     ELSE 'new' END`;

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

    const where = ["a.deleted_at IS NULL"];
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
                WHERE o.email = a.email AND o.id <> a.id AND o.deleted_at IS NULL) AS other_count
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
              NULL AS message,
              ${statusSql("a")} AS application_status,
              a.ip_address, a.created_at, a.updated_at
         FROM career_applications a
         LEFT JOIN career_jobs j ON j.id = a.job_id
        WHERE a.id = ? AND a.deleted_at IS NULL`,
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
        WHERE o.email = ? AND o.id <> ? AND o.deleted_at IS NULL
        ORDER BY o.created_at DESC`,
      [application.email, id]
    );

    res.json({ success: true, data: { ...application, others } });
  } catch (err) {
    console.error("getApplicationById error:", err);
    res.status(500).json({ success: false, message: "Failed to fetch application" });
  }
};

// Change status (new / reviewed / shortlisted / rejected)
export const updateApplicationStatus = async (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ success: false, message: "Invalid application id" });
    }

    const statusIndex = STATUSES.indexOf((req.body?.application_status || "").trim());
    if (statusIndex < 0) {
      return res.status(400).json({ success: false, message: "Invalid status" });
    }

    const [result] = await pool.query(
      "UPDATE career_applications SET status = ? WHERE id = ? AND deleted_at IS NULL",
      [statusIndex, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Application not found" });
    }

    res.json({ success: true, message: "Status updated" });
  } catch (err) {
    console.error("updateApplicationStatus error:", err);
    res.status(500).json({ success: false, message: "Failed to update status" });
  }
};

// Soft delete
export const deleteApplication = async (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ success: false, message: "Invalid application id" });
    }

    const [result] = await pool.query(
      "UPDATE career_applications SET deleted_at = NOW() WHERE id = ? AND deleted_at IS NULL",
      [id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Application not found" });
    }

    res.json({ success: true, message: "Application moved to trash" });
  } catch (err) {
    console.error("deleteApplication error:", err);
    res.status(500).json({ success: false, message: "Failed to delete application" });
  }
};

// Number of applications still marked "new" (status 0)
export const getNewApplicationCount = async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT COUNT(*) AS total FROM career_applications WHERE status = 0 AND deleted_at IS NULL"
    );
    res.json({ success: true, data: { count: rows[0].total } });
  } catch (err) {
    console.error("getNewApplicationCount error:", err);
    res.status(500).json({ success: false, message: "Failed to fetch count" });
  }
};