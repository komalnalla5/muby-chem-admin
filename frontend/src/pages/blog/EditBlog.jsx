import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Save, X, ArrowLeft } from "lucide-react";
import api from "../../services/api";
import { BLOG_IMAGE_URL } from "../../config";
import ImageUpload from "../../components/ImageUpload";
import RichTextEditor from "../../components/RichTextEditor";
import CategorySelect from "../../components/CategorySelect";

//19/12 for 21/12
const emptyForm = {
  blog_title: "",
  slug: "",
  blog_heading: "",
  blog_sub_heading: "",
  categories: [],
  status: "active",
  banner_heading: "",
  blog_banner_alt_text: "",
  blog_img_alt_text: "",
  author_name: "",
  author_desegnation: "",
  description: "",
  key_features: "",
};


function Field({ label, required, error, children }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700">
        {label} {required && <span className="text-red-600">*</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
const inputClass = (hasError) =>
  `w-full rounded border px-3 py-2 text-sm outline-none focus:border-brand ${
    hasError ? "border-red-500" : "border-gray-300"
  }`;

// shows the saved image with a remove button
function CurrentImage({ label, required, name, onRemove, error }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700">
        {label} {required && <span className="text-red-600">*</span>}
      </label>
      <div className="relative flex h-40 items-center justify-center rounded border border-gray-300 bg-gray-50 p-2">
        <img
          src={`${BLOG_IMAGE_URL}/${name}`}
          alt={label}
          className="max-h-full max-w-full rounded object-contain"
        />
        <button
          type="button"
          onClick={onRemove}
          title="Remove image"
          className="absolute right-2 top-2 rounded-full bg-red-600 p-1 text-white hover:bg-red-700"
        >
          <X size={14} />
        </button>
      </div>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
function EditBlog() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [existing, setExisting] = useState({ banner: null, blog: null, author: null });
  const [bannerFile, setBannerFile] = useState(null);
  const [blogFile, setBlogFile] = useState(null);
  const [authorFile, setAuthorFile] = useState(null);
  const [removed, setRemoved] = useState({ banner: false, blog: false, author: false });
  const [categoryOptions, setCategoryOptions] = useState([]);

  useEffect(() => {
    api
      .get("/blog/categories")
      .then((res) => setCategoryOptions(res.data.data))
      .catch((err) => console.error("Load categories error:", err));
  }, []);

  useEffect(() => {
    const loadBlog = async () => {
      try {
        const res = await api.get(`/blog/${id}`);
        const b = res.data.data;
        let cats = [];
        try {
          const parsed = typeof b.categories === "string" ? JSON.parse(b.categories) : b.categories;
          if (Array.isArray(parsed)) cats = parsed;
        } catch {
          cats = [];
        }
        setForm({
          blog_title: b.blog_title || "",
          slug: b.slug || "",
          blog_heading: b.blog_heading || "",
          blog_sub_heading: b.blog_sub_heading || "",
          categories: cats,
          status: b.status || "active",
          banner_heading: b.banner_heading || "",
          blog_banner_alt_text: b.blog_banner_alt_text || "",
          blog_img_alt_text: b.blog_img_alt_text || "",
          author_name: b.author_name || "",
          author_desegnation: b.author_desegnation || "",
          description: b.description || "",
          key_features: b.key_features || "",
        });
        setExisting({
          banner: b.blog_banner_img,
          blog: b.blog_img,
          author: b.author_img,
        });
      } catch (err) {
        console.error("Load blog error:", err);
        setErrors({ blog_title: "Failed to load blog" });
      } finally {
        setLoading(false);
      }
    };
    loadBlog();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "slug") {
      setForm({ ...form, slug: value.toLowerCase().replace(/\s+/g, "-") });
    } else {
      setForm({ ...form, [name]: value });
    }
    setErrors({ ...errors, [name]: "" });
  };

  // true when a saved image is still in use
  const hasBanner = existing.banner && !removed.banner;
  const hasBlog = existing.blog && !removed.blog;
  const hasAuthor = existing.author && !removed.author;
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    if (!form.blog_title.trim())
      return setErrors({ blog_title: "Blog title is required" });
    if (!form.slug.trim())
      return setErrors({ slug: "Slug is required" });
    if (!form.blog_heading.trim())
      return setErrors({ blog_heading: "Blog heading is required" });
    if (!hasBanner && !bannerFile)
      return setErrors({ blog_banner_img: "Blog banner image is required" });
    if (!hasBlog && !blogFile)
      return setErrors({ blog_img: "Blog image is required" });
    if (!form.banner_heading.trim())
      return setErrors({ banner_heading: "Banner Heading is required" });
    try {
      setSaving(true);
      const data = new FormData();
      Object.entries(form).forEach(([key, value]) => {
       if (key === "categories") {
          data.append("categories", JSON.stringify(value));
        } else {
          data.append(key, value ?? "");
        }
      });
      if (bannerFile) data.append("blog_banner_img", bannerFile);
      if (blogFile) data.append("blog_img", blogFile);
      if (authorFile) data.append("author_img", authorFile);
      if (removed.banner) data.append("remove_banner", "1");
      if (removed.blog) data.append("remove_blog_img", "1");
      if (removed.author) data.append("remove_author_img", "1");
      await api.put(`/blog/${id}`, data);
      navigate("/blog");
    } catch (err) {
      console.error("Update blog error:", err);
      const message = err.response?.data?.message || "Failed to update blog";
      if (err.response?.status === 409) {
        setErrors({ slug: message });
      } else if (message.toLowerCase().includes("image")) {
        setErrors({ blog_img: message });
      } else {
        setErrors({ blog_title: message });
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="p-6 text-gray-500">Loading...</p>;
  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-brand">Edit Blog</h1>
        <Link to="/blog" className="btn btn-back">
          <ArrowLeft size={16} />
          Back
        </Link>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="mb-4 rounded-lg bg-white p-6 shadow">
          <h2 className="mb-4 text-sm font-semibold uppercase text-brand">Basic Details</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Blog Title" required error={errors.blog_title}>
              <input
                type="text"
                name="blog_title"
                placeholder="Enter blog title"
                value={form.blog_title}
                onChange={handleChange}
                className={inputClass(errors.blog_title)}
              />
            </Field>
            <Field label="Slug" required error={errors.slug}>
              <input
                type="text"
                name="slug"
                placeholder="Enter slug"
                value={form.slug}
                onChange={handleChange}
                className={inputClass(errors.slug)}
              />
            </Field>
            <Field label="Blog Heading" required error={errors.blog_heading}>
              <input
                type="text"
                name="blog_heading"
                placeholder="Enter blog heading"
                value={form.blog_heading}
                onChange={handleChange}
                className={inputClass(errors.blog_heading)}
              />
            </Field>
            <Field label="Blog Sub Heading">
              <input
                type="text"
                name="blog_sub_heading"
                placeholder="Enter blog sub heading"
                value={form.blog_sub_heading}
                onChange={handleChange}
                className={inputClass(false)}
              />
            </Field>
             <Field label="Categories">
              <CategorySelect
                options={categoryOptions}
                selected={form.categories}
                onChange={(list) => setForm({ ...form, categories: list })}
              />
            </Field>
            <Field label="Status">
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </Field>
          </div>
        </div>
        {/* Banner + blog image */}
        <div className="mb-4 rounded-lg bg-white p-6 shadow">
          <h2 className="mb-4 text-sm font-semibold uppercase text-brand">Banner</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              {hasBanner ? (
                <CurrentImage
                  label="Banner Image"
                  required
                  name={existing.banner}
                  onRemove={() => setRemoved({ ...removed, banner: true })}
                />
              ) : (
                <ImageUpload
                  label="Banner Image"
                  required
                  file={bannerFile}
                  onChange={(file) => {
                    setBannerFile(file);
                    setErrors({ ...errors, blog_banner_img: "" });
                  }}
                  error={errors.blog_banner_img}
                />
              )}
              <div className="mt-3">
                <Field label="Banner Image Alt Text">
                  <input
                    type="text"
                    name="blog_banner_alt_text"
                    value={form.blog_banner_alt_text}
                    placeholder="banner-img"
                    onChange={handleChange}
                    className={inputClass(false)}
                  />
                </Field>
              </div>
              <div className="mt-3">
                <Field label="Banner Heading" required error={errors.banner_heading}>
                  <input
                    type="text"
                    name="banner_heading"
                    value={form.banner_heading}
                    placeholder="Enter banner heading"
                    onChange={handleChange}
                    className={inputClass(errors.banner_heading)}
                  />
                </Field>
              </div>
              <div className="mt-3">
                <Field label="Key Features">
                  <RichTextEditor
                    value={form.key_features}
                    onChange={(html) => setForm({ ...form, key_features: html })}
                    placeholder="Write the key features. Use the bullet button for a list."
                  />
                </Field>
              </div>
            </div>

            <div>
              {hasBlog ? (
                <CurrentImage
                  label="Blog Image"
                  required
                  name={existing.blog}
                  onRemove={() => setRemoved({ ...removed, blog: true })}
                />
              ) : (
                <ImageUpload
                  label="Blog Image"
                  required
                  file={blogFile}
                  onChange={(file) => {
                    setBlogFile(file);
                    setErrors({ ...errors, blog_img: "" });
                  }}
                  error={errors.blog_img}
                />
              )}
              <div className="mt-3">
                <Field label="Blog Image Alt Text">
                  <input
                    type="text"
                    name="blog_img_alt_text"
                    value={form.blog_img_alt_text}
                    placeholder="blog-img"
                    onChange={handleChange}
                    className={inputClass(false)}
                  />
                </Field>
              </div>
              <div className="mt-3">
                <Field label="Description">
                  <RichTextEditor
                    value={form.description}
                    onChange={(html) => setForm({ ...form, description: html })}
                    placeholder="Write the blog description..."
                  />
                </Field>
              </div>
            </div>
          </div>
        </div>
        {/* Author */}
        <div className="mb-4 rounded-lg bg-white p-6 shadow">
          <h2 className="mb-4 text-sm font-semibold uppercase text-brand">Author</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-4">
              <Field label="Author Name">
                <input
                  type="text"
                  name="author_name"
                  placeholder="Enter author name"
                  value={form.author_name}
                  onChange={handleChange}
                  className={inputClass(false)}
                />
              </Field>
              <Field label="Author Designation">
                <input
                  type="text"
                  name="author_desegnation"
                  placeholder="Enter author designation"
                  value={form.author_desegnation}
                  onChange={handleChange}
                  className={inputClass(false)}
                />
              </Field>
            </div>
            {hasAuthor ? (
              <CurrentImage
                label="Author Image"
                name={existing.author}
                onRemove={() => setRemoved({ ...removed, author: true })}
              />
            ) : (
              <ImageUpload label="Author Image" file={authorFile} onChange={setAuthorFile} />
            )}
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-2">
          <button type="submit" disabled={saving} className="btn-update">
            <Save size={16} />
            {saving ? "Saving..." : "Update"}
          </button>
          <Link to="/blog" className="btn btn-cancel">
            <X size={16} />
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

export default EditBlog;