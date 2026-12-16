import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Trash2, FileText } from "lucide-react";
import Swal from "sweetalert2";
import api from "../../services/api";
import { RESUME_URL } from "../../config";

const statusStyles = {
  new: "bg-blue-100 text-blue-700",
  reviewed: "bg-cyan-100 text-cyan-700",
  shortlisted: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
};

function Row({ label, children }) {
  return (
    <div className="border-b border-gray-300 py-3 last:border-b-0">
      <span className="font-bold text-brand">{label}:</span>{" "}
      <span className="text-slate-900">{children || "-"}</span>
    </div>
  );
}

function Info({ label, children }) {
  return (
    <div>
      <p className="text-sm font-bold text-brand">{label}</p>
      <div className="mt-1 text-base text-gray-900">{children || "-"}</div>
    </div>
  );
}

function StatusBadge({ status }) {
  return (
    <span
      className={`rounded-full px-2 py-1 text-xs font-medium capitalize ${
        statusStyles[status] || "bg-gray-200 text-gray-600"
      }`}
    >
      {status}
    </span>
  );
}

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "-";

const formatDateTime = (value) =>
  value
    ? new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
    : "-";

function ViewCareerApplication() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingStatus, setSavingStatus] = useState(false);

  // reloads when the id changes (clicking an "other application" link)
  useEffect(() => {
    const loadApplication = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await api.get(`/career-applications/${id}`);
        setApp(res.data.data);
      } catch (err) {
        console.error("Load application error:", err);
        setError(err.response?.data?.message || "Failed to load application");
      } finally {
        setLoading(false);
      }
    };
    loadApplication();
  }, [id]);

  const handleStatusChange = async (e) => {
    const next = e.target.value;
    const previous = app.application_status;
    setApp((prev) => ({ ...prev, application_status: next }));

    try {
      setSavingStatus(true);
      await api.patch(`/career-applications/${id}/status`, { application_status: next });
    } catch (err) {
      setApp((prev) => ({ ...prev, application_status: previous }));
      Swal.fire({
        title: "Cannot update status",
        text: err.response?.data?.message || "Failed to update status",
        icon: "error",
        confirmButtonColor: "#773135",
      });
    } finally {
      setSavingStatus(false);
    }
  };

  const handleDelete = async () => {
    const result = await Swal.fire({
      title: "Move to trash?",
      text: `The application from "${app.name}" will be moved to Trash. You can restore it later from the Trash page.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#773135",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, delete",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) return;

    try {
      await api.delete(`/career-applications/${id}`);
      await Swal.fire({
        title: "Moved to trash",
        icon: "success",
        confirmButtonColor: "#773135",
        timer: 1500,
      });
      navigate("/career-applications");
    } catch (err) {
      Swal.fire({
        title: "Cannot delete",
        text: err.response?.data?.message || "Failed to delete application",
        icon: "error",
        confirmButtonColor: "#773135",
      });
    }
  };

  if (loading) return <p className="text-gray-500">Loading...</p>;
  if (error) {
    return (
      <div>
        <p className="mb-4 text-red-600">{error}</p>
        <Link to="/career-applications" className="text-sm text-brand underline">
          Back to applications
        </Link>
      </div>
    );
  }

  const location = [app.city, app.country].filter(Boolean).join(", ");

  return (
    <div>
      {/* Header */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-brand">Application Details</h1>
          <p className="text-sm text-gray-700">Application submitted from the website Career page.</p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/career-applications"
            className="flex items-center gap-2 rounded border border-gray-300 bg-[#8d8484] px-4 py-2 text-sm font-bold text-white hover:bg-gray-100"
          >
            <ArrowLeft size={16} />
            Back to Applications
          </Link>
          <button
            type="button"
            onClick={handleDelete}
            className="flex items-center gap-2 rounded bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700"
          >
            <Trash2 size={16} />
            Delete Application
          </button>
        </div>
      </div>

      {/* Same email applied to other positions */}
      {app.others.length > 0 && (
        <div className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-5">
          <p className="mb-2 font-bold text-amber-900">
            This email has {app.others.length} other application
            {app.others.length > 1 ? "s" : ""}.
          </p>
          <ul className="list-disc space-y-1 pl-6 text-sm text-amber-900">
            {app.others.map((o) => (
              <li key={o.id}>
                <Link
                  to={`/career-applications/view/${o.id}`}
                  className="text-brand underline hover:text-brand-dark"
                >
                  {o.position_title}
                </Link>{" "}
                — {formatDate(o.created_at)}{" "}
                <StatusBadge status={o.application_status} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Applicant details */}
      <div className="mb-4 rounded-lg bg-white p-6 shadow-lg">
        <h2 className="mb-4 text-sm font-semibold uppercase text-brand">Applicant Details</h2>
        <div className="rounded-xl bg-[#fdf1f1] p-6 shadow">
          <div className="grid gap-x-8 lg:grid-cols-2">
            <div>
              <Row label="Name">{app.name}</Row>
              <Row label="Email">{app.email}</Row>
              <Row label="Phone">{app.phone}</Row>
            </div>
            <div>
              <Row label="Applied For">{app.position_title}</Row>
              <Row label="Applied On">{formatDateTime(app.created_at)}</Row>
              <Row label="Location">{location}</Row>
            </div>
          </div>
        </div>
      </div>

      {/* Additional details */}
      <div className="mb-4 rounded-lg bg-white p-6 shadow">
        <h3 className="mb-4 text-sm font-semibold uppercase text-brand">Additional Details</h3>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Info label="Status">
            <select
              value={app.application_status}
              onChange={handleStatusChange}
              disabled={savingStatus}
              className="rounded border border-gray-300 bg-white px-3 py-2 text-sm capitalize outline-none focus:border-brand disabled:opacity-60"
            >
              <option value="new">New</option>
              <option value="reviewed">Reviewed</option>
              <option value="shortlisted">Shortlisted</option>
              <option value="rejected">Rejected</option>
            </select>
          </Info>
          <Info label="Resume">
            {app.resume_path && (
              <a
                href={`${RESUME_URL}/${app.resume_path}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 break-all text-brand underline hover:text-brand-dark"
              >
                <FileText size={16} className="shrink-0" />
                {app.resume_original_name || "Download resume"}
              </a>
            )}
          </Info>
          <Info label="City">{app.city}</Info>
          <Info label="Country">{app.country}</Info>
          <Info label="IP Address">{app.ip_address}</Info>
          <Info label="Last Updated">{formatDateTime(app.updated_at)}</Info>
        </div>
        <p className="mt-4 text-xs text-gray-500">
          City and country come from the applicant's IP address and are approximate.
        </p>
      </div>

      {/* Message */}
      <div className="rounded-lg bg-white p-6 shadow">
        <h3 className="mb-3 text-2xl font-semibold text-brand">Message</h3>
        {app.message ? (
          <p className="whitespace-pre-wrap text-gray-900">{app.message}</p>
        ) : (
          <p className="text-gray-500">No message provided.</p>
        )}
      </div>
    </div>
  );
}

export default ViewCareerApplication;