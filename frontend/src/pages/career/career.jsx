import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { Search, X, Plus, Trash2, Pencil, Eye , FolderKanban, MailQuestionMark } from "lucide-react";
import Swal from "sweetalert2";
import api from "../../services/api";

const emptyFilters = { search: "", location: "", business_unit_id: "", status: "" };
const pageSize = 10;

function Career() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState(emptyFilters);
  const [applied, setApplied] = useState(emptyFilters);
  const [reload, setReload] = useState(0);
  const [newCount, setNewCount] = useState(0);
  const [locations, setLocations] = useState([]);
  const [businessUnits, setBusinessUnits] = useState([]);

// count of new applications for the badge
useEffect(() => {
  const loadNewCount = async () => {
    try {
      const res = await api.get("/career-applications/new-count");
      setNewCount(res.data.data.count);
    } catch (err) {
      console.error("Load new application count error:", err);
    }
  };
  loadNewCount();
}, []);

  useEffect(() => {
    const loadJobs = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await api.get("/career", {
          params: { ...applied, page, limit: pageSize },
        });
        setJobs(res.data.data);
        setTotal(res.data.pagination.total);
        setTotalPages(res.data.pagination.totalPages);
      } catch (err) {
        console.error("Load jobs error:", err);
        setError("Failed to load jobs");
      } finally {
        setLoading(false);
      }
    };
    loadJobs();
  }, [applied, page, reload]);

  useEffect(() => {
  const loadOptions = async () => {
    try {
      const [locRes, buRes] = await Promise.all([
        api.get("/career/locations"),
        api.get("/career/business-units"),
      ]);
      setLocations(locRes.data.data);
      setBusinessUnits(buRes.data.data);
    } catch (err) {
      console.error("Load filter options error:", err);
    }
  };
  loadOptions();
}, [reload]);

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

  // Delete job (soft delete -> moves to trash)
  const handleDelete = async (job) => {
    const result = await Swal.fire({
      title: "Move to trash?",
      text: `"${job.job_title}" will be moved to Trash. You can restore it later from the Trash page.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#773135",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, delete",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) return;

    try {
      await api.delete(`/career/${job.id}`);
      if (jobs.length === 1 && page > 1) setPage(page - 1);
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
        text: err.response?.data?.message || "Failed to delete job",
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
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-brand">Career Jobs</h1>
        <div className="flex items-center gap-2">
        <Link
          to="/career/add"
          className="flex items-center gap-2 rounded bg-brand px-4 py-2 text-sm text-white hover:bg-brand-dark"
        >
          <Plus size={16} />
          Add Job
        </Link>
         <Link
          to="/business-units"
          className="flex items-center gap-2 rounded border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
        >
          <FolderKanban size={16} />
         Business Unit
        </Link>
         <Link
          to="/career-applications"
          className="flex items-center gap-2 rounded border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
        >
          <MailQuestionMark size={16} />
          Application
            {newCount > 0 && (
                <span
                title={`${newCount} new application${newCount > 1 ? "s" : ""}`}
                className="min-w-[1.5rem] rounded-md bg-red-600 px-2 py-0.5 text-center text-xs font-bold text-white"
                >
                {newCount > 99 ? "99+" : newCount}
                </span>
            )}
        </Link>
        </div>
      </div>

      {/* Filter form */}
      <form onSubmit={handleSearch} className="mb-4 rounded-lg bg-white p-4 shadow">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
           <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Job Title</label>
              <input
                type="text"
                name="search"
                value={filters.search}
                onChange={handleChange}
                placeholder="Search by job title..."
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Business Unit</label>
              <select
                name="business_unit_id"
                value={filters.business_unit_id}
                onChange={handleChange}
                className={`${inputClass} bg-white`}
              >
                <option value="">All</option>
                {businessUnits.map((b) => (
                  <option key={b.id} value={b.id}>{b.title}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Location</label>
              <select
                name="location"
                value={filters.location}
                onChange={handleChange}
                className={`${inputClass} bg-white`}
              >
                <option value="">All</option>
                {locations.map((loc) => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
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
              <option value="1">Active</option>
              <option value="0">Inactive</option>
            </select>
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
              <th className="px-4 py-3">Job Title</th>
              <th className="px-4 py-3">Business Unit</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Sort Order</th>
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
            {!loading && !error && jobs.length === 0 && (
              <tr>
                <td colSpan="7" className="px-4 py-6 text-center text-gray-500">No jobs found</td>
              </tr>
            )}
            {!loading &&
              !error &&
              jobs.map((j, index) => (
                <tr
                  key={j.id}
                  className="border-t border-gray-100 text-gray-900 hover:bg-brand-light/40"
                >
                  <td className="px-4 py-3">{startIndex + index + 1}</td>
                  <td className="px-4 py-3 font-semibold">{j.job_title}</td>
                  <td className="px-4 py-3">{j.business_unit || "-"}</td>
                  <td className="px-4 py-3">{j.location || "-"}</td>
                  <td className="px-4 py-3">{j.sort_order || "-"}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-medium ${
                        j.status === 1
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {j.status === 1 ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Link
                        to={`/career/view/${j.id}`}
                        title="View"
                        className="rounded-md bg-green-600 p-2 text-white hover:bg-green-700"
                      >
                        <Eye size={18} />
                      </Link>
                      <Link
                        to={`/career/edit/${j.id}`}
                        title="Edit"
                        className="rounded-md bg-[#1f71f3] p-2 text-white hover:bg-[#1a5fd1]"
                      >
                        <Pencil size={18} />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(j)}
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
          Showing {total === 0 ? 0 : startIndex + 1} to {startIndex + jobs.length} of {total}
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

export default Career;