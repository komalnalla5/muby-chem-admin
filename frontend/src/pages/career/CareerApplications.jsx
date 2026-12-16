import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { Search, X, Trash2, Eye, ArrowLeft } from "lucide-react";
import Swal from "sweetalert2";
import api from "../../services/api";

const emptyFilters = { search: "", position: "", status: "", date_from: "", date_to: "" };
const pageSize = 10;

const statusStyles = {
  new: "bg-blue-100 text-blue-700",
  reviewed: "bg-cyan-100 text-cyan-700",
  shortlisted: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
};

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "-";

function CareerApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState(emptyFilters);
  const [applied, setApplied] = useState(emptyFilters);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const loadApplications = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await api.get("/career-applications", {
          params: { ...applied, page, limit: pageSize },
        });
        setApplications(res.data.data);
        setTotal(res.data.pagination.total);
        setTotalPages(res.data.pagination.totalPages);
      } catch (err) {
        console.error("Load applications error:", err);
        setError("Failed to load applications");
      } finally {
        setLoading(false);
      }
    };
    loadApplications();
  }, [applied, page, reload]);

  const handleChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setApplied(filters);
    setPage(1);
  };

  const handleReset = () => {
    setFilters(emptyFilters);
    setApplied(emptyFilters);
    setPage(1);
  };

  // Delete application (soft delete -> moves to trash)
  const handleDelete = async (app) => {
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
      await api.delete(`/career-applications/${app.id}`);
      if (applications.length === 1 && page > 1) setPage(page - 1);
      else setReload((n) => n + 1);

      Swal.fire({
        title: "Moved to trash",
        icon: "success",
        confirmButtonColor: "#773135",
        timer: 1500,
      });
    } catch (err) {
      Swal.fire({
        title: "Cannot delete",
        text: err.response?.data?.message || "Failed to delete application",
        icon: "error",
        confirmButtonColor: "#773135",
      });
    }
  };

  const startIndex = (page - 1) * pageSize;
  const inputClass =
    "w-full rounded border border-gray-300 px-3 py-2 text-sm outline-none focus:border-brand";

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-brand">Career Applications</h1>
          <Link
            to="/career"
            className="flex items-center justify-center gap-2 rounded border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
          >
            <ArrowLeft size={16} />
            Back to Career
          </Link>
      </div>

      {/* Filter form */}
      <form onSubmit={handleSearch} className="mb-4 rounded-lg bg-white p-4 shadow">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Applicant</label>
            <input
              type="text"
              name="search"
              value={filters.search}
              onChange={handleChange}
              placeholder="Name, email or phone..."
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Position</label>
            <input
              type="text"
              name="position"
              value={filters.position}
              onChange={handleChange}
              placeholder="Search by position..."
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Status</label>
            <select
              name="status"
              value={filters.status}
              onChange={handleChange}
              className={`${inputClass} bg-white`}
            >
              <option value="">All</option>
              <option value="new">New</option>
              <option value="reviewed">Reviewed</option>
              <option value="shortlisted">Shortlisted</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
          <div />
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Date From</label>
            <input
              type="date"
              name="date_from"
              value={filters.date_from}
              onChange={handleChange}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Date To</label>
            <input
              type="date"
              name="date_to"
              value={filters.date_to}
              onChange={handleChange}
              className={inputClass}
            />
          </div>
          <div className="flex items-end gap-2">
            <button
              type="submit"
              className="flex items-center gap-2 rounded bg-brand px-4 py-2 text-sm text-white hover:bg-brand-dark"
            >
              <Search size={16} />
              Search
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-2 rounded border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
            >
              <X size={16} />
              Reset
            </button>
          </div>
        </div>
      </form>

      {/* Listing table */}
      <div className="overflow-x-auto rounded-lg bg-white shadow">
        <table className="w-full text-left text-sm">
          <thead className="bg-brand-light text-brand">
            <tr>
              <th className="px-4 py-3">Sr</th>
              <th className="px-4 py-3">Applicant</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Position</th>
              <th className="px-4 py-3">Applied On</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan="7" className="px-4 py-6 text-center text-gray-500">Loading...</td>
              </tr>
            )}
            {!loading && error && (
              <tr>
                <td colSpan="7" className="px-4 py-6 text-center text-red-600">{error}</td>
              </tr>
            )}
            {!loading && !error && applications.length === 0 && (
              <tr>
                <td colSpan="7" className="px-4 py-6 text-center text-gray-500">
                  No applications found
                </td>
              </tr>
            )}
            {!loading &&
              !error &&
              applications.map((a, index) => (
                <tr
                  key={a.id}
                  className="border-t border-gray-100 text-gray-900 hover:bg-brand-light/40"
                >
                  <td className="px-4 py-3">{startIndex + index + 1}</td>
                  <td className="px-4 py-3">
                    <div className="font-semibold">{a.name}</div>
                    <div className="text-xs text-gray-600">{a.email}</div>
                    {Number(a.other_count) > 0 && (
                      <span
                        title="This email has applied for other positions too. Open the application to see them."
                        className="mt-1 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800"
                      >
                        +{a.other_count} other application{Number(a.other_count) > 1 ? "s" : ""}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">{a.phone || "-"}</td>
                  <td className="px-4 py-3">{a.position_title}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{formatDate(a.created_at)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-medium capitalize ${
                        statusStyles[a.application_status] || "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {a.application_status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Link
                        to={`/career-applications/view/${a.id}`}
                        title="View"
                        className="rounded-md bg-green-600 p-2 text-white hover:bg-green-700"
                      >
                        <Eye size={18} />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(a)}
                        title="Delete"
                        className="rounded-md bg-red-600 p-2 text-white hover:bg-red-700"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
        <p>
          Showing {total === 0 ? 0 : startIndex + 1} to {startIndex + applications.length} of {total}
        </p>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPage(page - 1)}
            disabled={page === 1}
            className="rounded border border-gray-300 bg-white px-3 py-1 hover:bg-brand-light disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>
          <span>
            Page {page} of {totalPages || 1}
          </span>
          <button
            onClick={() => setPage(page + 1)}
            disabled={page >= totalPages}
            className="rounded border border-gray-300 bg-white px-3 py-1 hover:bg-brand-light disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

export default CareerApplications;