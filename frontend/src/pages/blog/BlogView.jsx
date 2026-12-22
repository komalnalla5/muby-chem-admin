import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Pencil } from "lucide-react";
import DOMPurify from "dompurify";
import api from "../../services/api";
import { BLOG_IMAGE_URL } from "../../config";

const toDate = (value) =>value ? new Date(value).toLocaleDateString("en-IN", { dateStyle: "medium" }) : "—";
const toCategories = (value) => {
    try {
        const list = typeof value === "string" ? JSON.parse(value) : value;
        return Array.isArray(list) ? list.join(", ") : value;
    } catch {
        return value;
    }
};
function Card({ title, children, className = "" }) {
    return (
        <section className={`rounded-2xl border border-gray-200 bg-white p-6 shadow-sm ${className}`}>
            <h2 className="mb-4 text-lg font-semibold text-brand">{title}</h2>
            <div className="space-y-4">{children}</div>
        </section>
    );
}
function Field({ label, value }) {
    return (
        <div>
            <p className="text-xs font-semibold text-slate-500">{label}</p>
            <p className="whitespace-pre-wrap break-words text-sm text-gray-900">{value || "—"}</p>
        </div>
    );
}
function RichField({ label, value }) {
    const html = DOMPurify.sanitize(String(value || "—").replace(/&nbsp;|\u00a0/g, " "));
    return (
        <div>
            <p className="mb-1 text-xs font-semibold text-slate-500">{label}</p>
            <div
                className="break-words text-sm leading-6 text-gray-800 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-2 [&_ul]:list-disc [&_ul]:pl-5"
                dangerouslySetInnerHTML={{ __html: html }}
            />
        </div>
    );
}
function ImageField({ label, file, alt }) {
    return (
        <div>
            <p className="mb-1 text-xs font-semibold text-slate-500">{label}</p>
            {file ? (
                <img src={`${BLOG_IMAGE_URL}/${file}`} alt={alt || label} className="h-50 rounded-lg border object-contain" />
            ) : (
                <p className="text-sm text-gray-500">No image</p>
            )}
            <p className="mt-1 text-xs text-gray-500">Image alt: {alt || "—"}</p>
        </div>
    );
}
function BlogView() {
    const { id } = useParams();
    const [blog, setBlog] = useState(null);
    const [error, setError] = useState("");
    useEffect(() => {
        api.get(`/blog/${id}`)
            .then((res) => setBlog([res.data.data].flat()[0]))
            .catch(() => setError("Failed to load blog"));
    }, [id]);
    if (error) return <p className="text-red-600">{error}</p>;
    if (!blog) return <p>Loading...</p>;
    const active = blog.status === "active";
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-xl font-bold text-gray-900">Blog Details</h1>
                <div className="flex gap-2">
                    <Link to={`/blog/edit/${id}`} className="btn btn-edit">
                        <Pencil size={16} /> Edit
                    </Link>
                    <Link to="/blog" className="flex items-center gap-2 rounded-lg bg-gray-500 px-4 py-2 text-sm font-semibold text-white">
                        <ArrowLeft size={16} /> Back
                    </Link>
                </div>
            </div>
            <div className="relative h-72 overflow-hidden rounded-2xl bg-gray-300">
                {blog.blog_banner_img && (
                <img
                    src={`${BLOG_IMAGE_URL}/${blog.blog_banner_img}`}
                    alt={blog.blog_banner_alt_text || "Banner"}
                    className="h-full w-full object-cover"
                />
                )}
                <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/80 to-transparent p-8 text-white">
                    <p className="text-3xl font-bold">{blog.banner_heading}</p>
                    <p className="my-2 text-sm">Image alt: {blog.blog_banner_alt_text || "—"}</p>
                    <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                        {active ? "Active" : "Inactive"}
                    </span>
                </div>
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
                <Card title="Blog Content">
                    <Field label="Categories" value={toCategories(blog.categories)} />
                    <Field label="Blog title" value={blog.blog_title} />
                    <Field label="Blog heading" value={blog.blog_heading} />
                    <Field label="Sub heading" value={blog.blog_sub_heading} />
                    <RichField label="Description" value={blog.description} />
                    <RichField label="Key features" value={blog.key_features} />
                </Card>
                <Card title="Author & Publishing">
                    <ImageField label="Listing image" file={blog.blog_img} alt={blog.blog_img_alt_text} />
                    <Field label="Slug" value={blog.slug} />
                    <Field label="Created at" value={toDate(blog.created_at)} />
                    {/* author */}
                    <div className="flex items-center gap-4 rounded-xl bg-gray-50 p-4">
                        {blog.author_img ? (
                            <img
                                src={`${BLOG_IMAGE_URL}/${blog.author_img}`}
                                alt={blog.author_name || "Author"}
                                className="h-16 w-16 shrink-0 rounded-full border-2 border-white object-cover object-top shadow"
                            />
                        ) : (
                            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gray-200 text-xs text-gray-500">
                                No image
                            </div>
                        )}
                        <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-500">Author</p>
                            <p className="text-base font-semibold text-gray-900">{blog.author_name || "—"}</p>
                            <p className="text-sm text-gray-600">{blog.author_desegnation || "—"}</p>
                        </div>
                    </div>
                    {/* end */}
                   
                </Card>
            </div>
        </div>
    );
}
export default BlogView;