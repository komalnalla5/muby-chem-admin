import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, X, Plus, Pencil, Trash2, Eye } from "lucide-react";
import Swal from "sweetalert2";
import api from "../../services/api";
import { BLOG_IMAGE_URL } from "../../config";
const emptyFilters = { search: "", status: "" };

  // image formate
function BlogImg({ img, name }) {
    console.log("BLOG_IMAGE_URL", BLOG_IMAGE_URL);
    const [failed, setFailed] = useState(false);
    if (!img || failed) {
    return (
        <div className="flex h-12 w-12 items-center cat-image justify-center rounded border border-gray-200 bg-gray-100 text-[10px] text-gray-500">
        No image
        </div>
    );
    }
    return (
    <img
        src={`${BLOG_IMAGE_URL}/${img}`}
        alt={name}
        onError={() => setFailed(true)}
        className="h-12 w-12 rounded border border-gray-200 object-cover cat-image"
    />
    );
}

function Blog(){
    const [blogdata, setBlogs]= useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [page, setPage] = useState(1);
    const pageSize = 10;
    const [filters, setFilters] = useState(emptyFilters);
    const [applied, setApplied] = useState(emptyFilters);

     useEffect(() => {
        const loadblogs = async () => {
            try {
                const res = await api.get("/blog");
                setBlogs(res.data.data);
            } catch (err) {
                console.error("Load blogs error:", err);
                setError("Failed to load blogs");
            } finally {
                setLoading(false);
            }
        };
        loadblogs();
    }, []);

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

    const handleDelete = async (blog) => {
    const result = await Swal.fire({
        title: "Delete this blog?",
        text: blog.blog_title,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes, delete",
    });
    if (!result.isConfirmed) return;

    try {
        await api.delete(`/blog/${blog.id}`);
        setBlogs((prev) => prev.filter((x) => x.id !== blog.id));
        Swal.fire("Deleted!", "Blog deleted successfully", "success");
    } catch (err) {
        console.error("Delete blog error:", err);
        Swal.fire(
        "Cannot delete",
        err.response?.data?.message || "Failed to delete blog",
        "error"
        );
    }
    };

    // Categories formate
    const formatCategories = (categories) => {
        if (!categories) return "-";
        try {
            const parsed =
            typeof categories === "string"
                ? JSON.parse(categories)
                : categories;
            return Array.isArray(parsed) ? parsed.join(", ") : "-";
        } catch {
            return "-";
        }
    };

  // Apply the filters (name + status)
    const filtered = blogdata.filter((b) => {
        const matchName = b.blog_title
        .toLowerCase()
        .includes(applied.search.trim().toLowerCase());
        const matchStatus = applied.status === "" || b.status === applied.status;
        return matchName && matchStatus;
    });

    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    const currentPage = Math.min(page, totalPages);
    const startIndex = (currentPage - 1) * pageSize;
    const paginated = filtered.slice(startIndex, startIndex + pageSize);

   //User Interfase
    return (
    <div>
        <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-brand">Blogs</h1>
        <Link
            to="/blog/add"
            className="flex items-center gap-2 rounded bg-brand px-4 py-2 text-sm text-white hover:bg-brand-dark"
        >
            <Plus size={16} />
            Add Blog
        </Link>
        </div>
        {/* Filter block */}
        <form
            onSubmit={handleSearch}
            className="mb-4 rounded-lg bg-white p-4 shadow"
        >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                Name
                </label>
                <input
                type="text"
                name="search"
                value={filters.search}
                onChange={handleChange}
                placeholder="Search by blog title..."
                className="w-full rounded border border-gray-300 px-3 py-2 text-sm outline-none focus:border-brand"
                />
            </div>
            <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                Status
                </label>
                <select
                name="status"
                value={filters.status}
                onChange={handleChange}
                className="w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand"
                >
                <option value="">All</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                </select>
            </div>
            <div className="flex items-end gap-2">
                <button
                type="submit"
                className="btn btn-search"
                >
                <Search size={16} />
                Search
                </button>
                <button
                type="button"
                onClick={handleReset}
                className="btn btn-reset"
                >
                <X size={16} />
                Reset
                </button>
            </div>
            </div>
        </form>
        {/* Filter end */}
        {/* Table */}
        <div className="overflow-x-auto rounded-lg bg-white shadow">
        <table className="w-full text-left text-sm">
            <thead className="bg-brand-light text-brand">
                <tr>
                <th className="px-4 py-3">Sr.</th>
                <th className="px-4 py-3">Image</th>
                <th className="px-4 py-3"> Title</th>
                <th className="px-4 py-3">Heading</th>
                <th className="px-4 py-3">Categories</th>
                {/* <th className="px-4 py-3">Description</th> */}
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3 text-right">Action</th>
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
            {error && (
            <tr>
                <td colSpan="6" className="px-4 py-6 text-center text-red-600">
                    {error}
                </td>
            </tr>
            )}
            {!loading && !error && filtered.length === 0 && (
            <tr>
                <td colSpan="6" className="px-4 py-6 text-center text-gray-500">
                    No blogs found
                </td>
            </tr>
            )}
            {paginated.map((b, index) => (
                <tr
                key={b.id}
                className="border-t border-gray-100 text-gray-900 hover:bg-brand-light/40"
                >
                <td className="px-4 py-3">{ index + 1}</td>
                 <td className="px-4 py-3">
                  <BlogImg img={b.blog_img} name={b.blog_title} />

                </td>
                <td className="px-4 py-3 font-semibold">{b.blog_title}</td>
                <td className="px-4 py-3">{b.blog_heading}</td>
                <td className="px-4 py-3">
                   {formatCategories(b.categories)}
                </td>
                <td className="px-4 py-3">
                    <span
                    className={`rounded-full px-2 py-1 text-xs font-medium ${
                        b.status === "active"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                    >
                    {b.status}
                    </span>
                </td>
                <td className="px-4 py-3">
                    {new Date(b.created_at).toLocaleDateString("en-IN")}
                </td>
                <td className="px-4 py-3">
                <div className="flex justify-end gap-2">
                    <Link
                    to={`/blog/view/${b.id}`}
                    title="View"
                    className="rounded-md bg-orange-50 p-2 text-orange-600 hover:bg-orange-600 hover:text-white"
                    >
                    <Eye size={16} />
                    </Link>

                    <Link
                    to={`/blog/edit/${b.id}`}
                    title="Edit"
                    className="rounded bg-blue-50 p-2 text-blue-600 hover:bg-blue-600 hover:text-white"
                    >
                    <Pencil size={16} />
                    </Link>

                    <button
                        type="button"
                        onClick={() => handleDelete(b)}
                        title="Delete"
                        className="rounded bg-red-50 p-2 text-red-600 hover:bg-red-600 hover:text-white"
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
        {/* Pagination */}
        <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
        <p>
            Showing {filtered.length === 0 ? 0 : startIndex + 1} to{" "}
            {Math.min(startIndex + pageSize, filtered.length)} of {filtered.length}
        </p>
        <div className="flex items-center gap-2">
            <button
            type="button"
            onClick={() => setPage(currentPage - 1)}
            disabled={currentPage === 1}
            className="rounded border border-gray-300 bg-white px-3 py-1 hover:bg-brand-light disabled:cursor-not-allowed disabled:opacity-50"
            >
            Previous
            </button>
            <span>
            Page {currentPage} of {totalPages}
            </span>
            <button
            type="button"
            onClick={() => setPage(currentPage + 1)}
            disabled={currentPage >= totalPages}
            className="rounded border border-gray-300 bg-white px-3 py-1 hover:bg-brand-light disabled:cursor-not-allowed disabled:opacity-50"
            >
            Next</button>
            
        </div>
        </div>
    </div>
    );
}
export default Blog;