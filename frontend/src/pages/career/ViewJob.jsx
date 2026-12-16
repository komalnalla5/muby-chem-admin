import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Pencil } from "lucide-react";
import api from "../../services/api";
import RichText from "../../components/RichText";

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

  // optional sections, shown only when they have content
  const sections = [
    { title: "Responsibilities", html: job.responsibilities },
    { title: "Qualifications", html: job.qualifications },
    { title: "Experience", html: job.experience },
    { title: "Skills", html: job.skills },
    { title: "Technical Knowledge", html: job.technical_knowledge },
  ].filter((s) => hasContent(s.html));

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-brand">Job Details</h1>
        <div className="flex gap-2">
          <Link
            to="/career"
            className="flex items-center gap-2 rounded border border-gray-300 bg-[#8d8484] px-4 py-2 text-sm font-bold text-white hover:bg-gray-100"
          >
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
      <div className="mb-4 rounded-lg bg-white p-6 shadow-lg">
        <div className="rounded-xl bg-[#fdf1f1] p-6 shadow">
          <div className="grid gap-x-8 lg:grid-cols-2">
            <div>
              <Row label="Job Title">{job.job_title}</Row>
              <Row label="Business Unit">{job.business_unit}</Row>
            </div>
            <div>
              <Row label="Location">{job.location}</Row>
              <Row label="Shift Timing">{job.shift_timing}</Row>
            </div>
          </div>
        </div>
      </div>

      {/* Additional details */}
      <div className="mb-4 rounded-lg bg-white p-6 shadow">
        <h3 className="mb-4 text-sm font-semibold uppercase text-brand">
          Additional Details
        </h3>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Info label="Status">
            <span
              className={`rounded-full px-2 py-1 text-xs font-medium ${
                job.status === 1
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {job.status === 1 ? "Active" : "Inactive"}
            </span>
          </Info>
          <Info label="Sort Order">{String(job.sort_order)}</Info>
          <Info label="Created">{formatDate(job.created_at)}</Info>
          <Info label="Last Updated">{formatDate(job.updated_at)}</Info>
        </div>
      </div>

      {/* Job description */}
      <div className="mb-4 rounded-lg bg-white p-6 shadow">
        <h3 className="mb-3 text-2xl font-semibold text-brand">Job Description</h3>
        <RichText html={job.job_description} />
      </div>

      {/* Other rich text sections */}
      {sections.length > 0 && (
        <div className="rounded-lg bg-white p-6 shadow">
          <div className="grid gap-8 lg:grid-cols-2">
            {sections.map((s) => (
              <div key={s.title} className="min-w-0">
                <h3 className="mb-3 text-2xl font-semibold text-brand">{s.title}</h3>
                <RichText html={s.html} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default ViewJob;