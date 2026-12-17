import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft, Trash2, FileText, User, Mail, Phone, MapPin, Briefcase,
  CalendarPlus, CalendarClock, Flag, MessageSquare, Paperclip, Layers,
} from "lucide-react";
import Swal from "sweetalert2";
import api from "../../services/api";
import { RESUME_URL } from "../../config";

const statusStyles = {
  new: "bg-blue-100 text-blue-700",
  reviewed: "bg-cyan-100 text-cyan-700",
  shortlisted: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
};

function Field({ icon: Icon, label, children }) {
  return (
    <div className="min-w-0">
      <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-brand">
        <Icon size={14} />
        {label}
      </p>
      <div className="mt-1 break-words text-sm text-slate-900">{children || "-"}</div>
    </div>
  );
}

function SectionCard({ icon: Icon, title, children }) {
  return (
    <div className="min-w-0 overflow-hidden rounded-lg border border-gray-200 bg-white shadow">
      <div className="flex items-center gap-3 border-b border-gray-200 bg-[#fdf1f1] px-5 py-3">
        <span className="h-5 w-1.5 rounded-full bg-brand" />
        {Icon && <Icon size={16} className="text-brand" />}
        <h3 className="text-base font-semibold text-brand">{title}</h3>
      </div>
      <div className="min-w-0 p-4 text-sm leading-relaxed sm:p-5">{children}</div>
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
        <Link to="/career-applications" className="btn btn-back">
          Back to applications
        </Link>
      </div>
    );
  }
  if (!app) return <p className="text-gray-500">Application not found</p>;

  const location = [app.city, app.country].filter(Boolean).join(", ");
  const others = app.others || [];

  return (
    <div>
      {/* Page header */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-brand">Application Details</h1>
          <p className="text-sm text-gray-700">
            Application submitted from the website Career page.
          </p>
        </div>
        <div className="flex  gap-2">
          <Link to="/career-applications" className="btn btn-back">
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
      {others.length > 0 && (
        <div className="mb-4 flex gap-3 rounded-lg border-l-4 border-amber-500 bg-amber-50 p-5 shadow-sm">
          <Layers size={20} className="mt-0.5 shrink-0 text-amber-700" />
          <div className="min-w-0">
            <p className="font-bold text-amber-900">
              This email has {others.length} other application
              {others.length > 1 ? "s" : ""}.
            </p>
            <ul className="mt-2 space-y-1.5 text-sm text-amber-900">
              {others.map((o) => (
                <li key={o.id} className="flex flex-wrap items-center gap-2">
                  <Link
                    to={`/career-applications/view/${o.id}`}
                    className="font-medium text-brand underline hover:text-brand-dark"
                  >
                    {o.position_title}
                  </Link>
                  <span>— {formatDate(o.created_at)}</span>
                  <StatusBadge status={o.application_status} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Main details */}
      <div className="mb-4 rounded-lg border-l-4 border-brand bg-white p-4 shadow sm:p-5">
        {/* Row 1: applicant + status */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-200 pb-4">
          <Field icon={User} label="Applicant Name">
            {app.name && <span className="text-lg font-semibold">{app.name}</span>}
          </Field>
          <div>
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-brand">
              <Flag size={14} />
              Status
            </p>
            <select
              value={app.application_status}
              onChange={handleStatusChange}
              disabled={savingStatus}
              className={`mt-1 rounded-full border-0 px-3 py-1.5 text-sm font-medium capitalize outline-none focus:ring-2 focus:ring-brand disabled:opacity-60 ${
                statusStyles[app.application_status] || "bg-gray-200 text-gray-600"
              }`}
            >
              <option value="new">New</option>
              <option value="reviewed">Reviewed</option>
              <option value="shortlisted">Shortlisted</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>

        {/* Row 2: contact */}
        <div className="grid grid-cols-1 gap-5 py-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field icon={Mail} label="Email">
            {app.email && (
              <a href={`mailto:${app.email}`} className="text-brand hover:underline">
                {app.email}
              </a>
            )}
          </Field>
          <Field icon={Phone} label="Phone">
            {app.phone && (
              <a href={`tel:${app.phone}`} className="text-brand hover:underline">
                {app.phone}
              </a>
            )}
          </Field>
          <Field icon={MapPin} label="Location">{location}</Field>
        </div>

        {/* Row 3: application info */}
        <div className="grid grid-cols-1 gap-5 border-t border-gray-200 pt-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field icon={Briefcase} label="Applied For">{app.position_title}</Field>
          <Field icon={CalendarPlus} label="Applied On">{formatDateTime(app.created_at)}</Field>
          <Field icon={CalendarClock} label="Last Updated">{formatDateTime(app.updated_at)}</Field>
        </div>
      </div>

      {/* Message + resume */}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SectionCard icon={MessageSquare} title="Message">
            {app.message ? (
              <p className="whitespace-pre-wrap break-words text-gray-900">{app.message}</p>
            ) : (
              <p className="text-gray-500">No message provided.</p>
            )}
          </SectionCard>
        </div>

        <SectionCard icon={Paperclip} title="Resume">
          {app.resume_path ? (
            <a
              href={`${RESUME_URL}/${app.resume_path}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-lg border border-gray-200 p-3 hover:border-brand hover:bg-[#fdf1f1]"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-[#fdf1f1] text-brand">
                <FileText size={20} />
              </span>
              <span className="min-w-0">
                <span className="block break-all font-medium text-slate-900">
                  {app.resume_original_name || "Download resume"}
                </span>
                <span className="text-xs text-gray-500">Click to open in a new tab</span>
              </span>
            </a>
          ) : (
            <p className="text-gray-500">No resume uploaded.</p>
          )}
          <p className="mt-4 text-xs text-gray-500">
            City and country were provided by the applicant.
          </p>
        </SectionCard>
      </div>
    </div>
  );
}

export default ViewCareerApplication;