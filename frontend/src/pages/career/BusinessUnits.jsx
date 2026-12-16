import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Pencil, Trash2, ArrowLeft, Search, X } from "lucide-react";
import Swal from "sweetalert2";
import api from "../../services/api";

const emptyFilters = { search: "", status: "" };

function BusinessUnits() {
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState(emptyFilters);
  const [applied, setApplied] = useState(emptyFilters);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const loadUnits = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await api.get("/business-units", { params: applied });
        setUnits(res.data.data);
      } catch (err) {
        console.error("Load business units error:", err);
        setError("Failed to load business units");
      } finally {
        setLoading(false);
      }
    };
    loadUnits();
  }, [applied, reload]);

  const handleChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setApplied(filters);
  };

  const handleReset = () => {
    setFilters(emptyFilters);
    setApplied(emptyFilters);
  };

  // Delete business unit (soft delete -> moves to trash)
  const handleDelete = async (unit) => {
    const result = await Swal.fire({
      title: "Move to trash?",
      text: `"${unit.title}" will be moved to Trash. You can restore it later from the Trash page.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#773135",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, delete",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) return;

    try {
      await api.delete(`/business-units/${unit.id}`);
      setReload((n) => n + 1);

      Swal.fire({
        title: "Moved to trash",
        icon: "success",
        confirmButtonColor: "#773135",
        timer: 1500,
      });
    } catch (err) {
      // e.g. "This business unit has jobs..." (409)
      Swal.fire({
        title: "Cannot delete",
        text: err.response?.data?.message || "Failed to delete business unit",
        icon: "error",
        confirmButtonColor: "#773135",
      });
    }
  };

  const hasFilters = applied.search || applied.status;
  const inputClass =
    "w-full rounded border border-gray-300 px-3 py-2 text-sm outline-none focus:border-brand";

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-brand">Business Units</h1>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Link
            to="/business-units/add"
            className="flex items-center justify-center gap-2 rounded bg-brand px-4 py-2 text-sm text-white hover:bg-brand-dark"
          >
            <Plus size={16} />
            Add Business Unit
          </Link>

          <Link
            to="/career"
            className="flex items-center justify-center gap-2 rounded border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
          >
            <ArrowLeft size={16} />
            Back to Career
          </Link>
        </div>
      </div>

      {/* Filter form */}
      <form onSubmit={handleSearch} className="mb-4 rounded-lg bg-white p-4 shadow">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Title</label>
            <input
              type="text"
              name="search"
              value={filters.search}
              onChange={handleChange}
              placeholder="Search by title..."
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

      {error && (
        <div className="mb-4 rounded border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-x-auto rounded-lg bg-white shadow">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-600">
            <tr>
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3">Jobs</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan="6" className="px-4 py-6 text-center text-gray-500">
                  Loading...
                </td>
              </tr>
            )}
            {!loading && !error && units.length === 0 && (
              <tr>
                <td colSpan="6" className="px-4 py-6 text-center text-gray-500">
                  {hasFilters
                    ? "No business units match your search."
                    : 'No business units yet. Click "Add Business Unit" to create one.'}
                </td>
              </tr>
            )}
            {!loading &&
              units.map((u, index) => (
                <tr key={u.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-500">{index + 1}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">{u.title}</td>
                  <td className="max-w-xs truncate px-4 py-3 text-gray-600">
                    {u.description || "-"}
                  </td>
                  <td className="px-4 py-3 text-gray-700">{u.job_count}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-medium ${
                        u.status === 1
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {u.status === 1 ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Link
                        to={`/business-units/edit/${u.id}`}
                        title="Edit"
                        className="flex h-8 w-8 items-center justify-center rounded border border-gray-300 text-brand hover:bg-gray-100"
                      >
                        <Pencil size={16} />
                      </Link>
                      <button
                        type="button"
                        title="Delete"
                        onClick={() => handleDelete(u)}
                        className="flex h-8 w-8 items-center justify-center rounded border border-red-300 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default BusinessUnits;