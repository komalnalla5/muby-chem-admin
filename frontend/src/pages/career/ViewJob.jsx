import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft, Pencil, Briefcase, Building2, MapPin, Clock,
  ListOrdered, CalendarPlus, CalendarClock,
} from "lucide-react";
import api from "../../services/api";
import RichText from "../../components/RichText";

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

function SectionCard({ title, html }) {
  return (
    <div className="min-w-0 overflow-hidden rounded-lg border border-gray-200 bg-white shadow">
      <div className="flex items-center gap-3 border-b border-gray-200 bg-[#fdf1f1] px-5 py-3">
        <span className="h-5 w-1.5 rounded-full bg-brand" />
        <h3 className="text-base font-semibold text-brand">{title}</h3>
      </div>
      <div className="min-w-0 p-4 text-sm leading-relaxed sm:p-5 [&_*]:max-w-full [&_*]:!whitespace-normal [&_*]:![word-break:normal] [&_*]:![overflow-wrap:break-word] [&_img]:h-auto [&_table]:block [&_table]:overflow-x-auto">
        <RichText html={html} />
      </div>
    </div>
  );
}

// an editor that only holds empty tags counts as empty
const hasContent = (html) => !!html && html.replace(/<[^>]*>/g, "").trim() !== "";

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
    : "-";

function ViewJob() {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadJob = async () => {
      try {
        const res = await api.get(`/career/${id}`);
        setJob(res.data.data);
      } catch (err) {
        console.error("Load job error:", err);
        setError(err.response?.data?.message || "Failed to load job");
      } finally {
        setLoading(false);
      }
    };
    loadJob();
  }, [id]);

  if (loading) return <p className="text-gray-500">Loading...</p>;
  if (error) return <p className="text-red-600">{error}</p>;
  if (!job) return <p className="text-gray-500">Job not found</p>;

  // split rich text sections into two columns; empty ones are hidden
  const jd = hasContent(job.job_description) ? job.job_description : null;
  const leftSections = [
    { title: "Responsibilities", html: job.responsibilities },
    { title: "Skills", html: job.skills },
  ].filter((s) => hasContent(s.html));
  const rightSections = [
    { title: "Qualifications", html: job.qualifications },
    { title: "Experience", html: job.experience },
    { title: "Technical Knowledge", html: job.technical_knowledge },
  ].filter((s) => hasContent(s.html));

  // if only one column has content, let it span the full width
  const singleColumn = leftSections.length === 0 || rightSections.length === 0;

  return (
    <div>
      {/* Page header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-brand">Job Details</h1>
        <div className="flex flex-wrap gap-2">
          <Link to="/career" className="btn btn-back">
            <ArrowLeft size={16} />
            Back
          </Link>
          <Link
            to={`/career/edit/${job.id}`}
            className="flex items-center gap-2 rounded bg-brand px-4 py-2 text-sm font-bold text-white hover:bg-brand-dark"
          >
            <Pencil size={16} />
            Edit
          </Link>
        </div>
      </div>

      {/* Main details */}
      <div className="mb-4 rounded-lg border-l-4 border-brand bg-white p-4 shadow sm:p-5">
        {/* Row 1: title + status */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-200 pb-4">
          <Field icon={Briefcase} label="Job Title">
            {job.job_title && (
              <span className="text-lg font-semibold">{job.job_title}</span>
            )}
          </Field>
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              job.status === 1
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {job.status === 1 ? "Active" : "Inactive"}
          </span>
        </div>

        {/* Row 2: job info */}
        <div className="grid grid-cols-1 gap-5 py-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field icon={Building2} label="Business Unit">{job.business_unit}</Field>
          <Field icon={MapPin} label="Location">{job.location}</Field>
          <Field icon={Clock} label="Shift Timing">{job.shift_timing}</Field>
          <Field icon={ListOrdered} label="Sort Order">
            {job.sort_order != null ? String(job.sort_order) : "-"}
          </Field>
        </div>

        {/* Row 3: audit info */}
        <div className="grid grid-cols-1 gap-5 border-t border-gray-200 pt-4 sm:grid-cols-2">
          <Field icon={CalendarPlus} label="Created">{formatDate(job.created_at)}</Field>
          <Field icon={CalendarClock} label="Last Updated">{formatDate(job.updated_at)}</Field>
        </div>
      </div>

      {/* Job description (full width) */}
      {jd && (
        <div className="mb-4">
          <SectionCard title="Job Description" html={jd} />
        </div>
      )}

      {/* Other sections: two independent columns */}
      {(leftSections.length > 0 || rightSections.length > 0) && (
        <div
          className={`grid grid-cols-1 items-start gap-4 ${
            singleColumn ? "" : "lg:grid-cols-2"
          }`}
        >
          {leftSections.length > 0 && (
            <div className="flex min-w-0 flex-col gap-4">
              {leftSections.map((s) => (
                <SectionCard key={s.title} {...s} />
              ))}
            </div>
          )}
          {rightSections.length > 0 && (
            <div className="flex min-w-0 flex-col gap-4">
              {rightSections.map((s) => (
                <SectionCard key={s.title} {...s} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default ViewJob;