import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Save, X, ArrowLeft } from "lucide-react";
import api from "../../services/api";
import ImageUpload from "../../components/ImageUpload";
import RichTextEditor from "../../components/RichTextEditor";
import CategorySelect from "../../components/CategorySelect";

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

function AddBlog() {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [slugEdited, setSlugEdited] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [bannerFile, setBannerFile] = useState(null);
  const [blogFile, setBlogFile] = useState(null);
  const [authorFile, setAuthorFile] = useState(null);
  const [categoryOptions, setCategoryOptions] = useState([]);

  useEffect(() => {
    api
      .get("/blog/categories")
      .then((res) => setCategoryOptions(res.data.data))
      .catch((err) => console.error("Load categories error:", err));
  }, []);

  const SEP = "-";
  const makeSlug = (text) =>
    text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, SEP)
      .replace(new RegExp(`^${SEP}+|${SEP}+$`, "g"), "");

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "blog_title") {
      setForm({
        ...form,
        blog_title: value,
        ...(slugEdited ? {} : { slug: makeSlug(value) }),
      });
    } else if (name === "slug") {
      setSlugEdited(value !== "");
      setForm({ ...form, slug: value.toLowerCase().replace(/\s+/g, SEP) });
    } else {
      setForm({ ...form, [name]: value });
    }
    setErrors({
      ...errors,
      [name]: "",
      ...(name === "blog_title" ? { slug: "" } : {}),
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    if (!form.blog_title.trim())
      return setErrors({ blog_title: "Blog title is required" });
    if (!form.slug.trim())
      return setErrors({ slug: "Slug is required" });
    if (!form.blog_heading.trim())
    return setErrors({ blog_heading: "Blog heading is required" });
    if (!bannerFile)
      return setErrors({ blog_banner_img: "Blog banner image is required" });
    if (!blogFile)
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
      await api.post("/blog", data);
      navigate("/blog");
    } catch (err) {
      console.error("Create blog error:", err);
      const message = err.response?.data?.message || "Failed to save blog";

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
  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-brand">Add Blog</h1>
        <Link to="/blog" className="btn btn-back">
          <ArrowLeft size={16} />
          Back
        </Link>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="mb-4 rounded-lg bg-white p-6 shadow">
          <h2 className="mb-4 text-sm font-semibold uppercase text-brand">
            Basic Details
          </h2>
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
                className={inputClass(false)}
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
        {/* Banner */}
        <div className="mb-4 rounded-lg bg-white p-6 shadow">
          <h2 className="mb-4 text-sm font-semibold uppercase text-brand">
            Banner
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <ImageUpload
                label="Banner Image"
                required
                file={bannerFile}
                onChange={setBannerFile}
                error={errors.blog_banner_img}
              />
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
              <div  className="mt-3">
                <Field label="Banner Heading" required error={errors.banner_heading} >
                    <input
                    type="text"
                    name="banner_heading"
                    value={form.banner_heading}
                    placeholder="Enter banner heading"
                    onChange={handleChange}
                    className={inputClass(false)}
                    />
                </Field>
              </div>
                <div  className="mt-3">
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
          <h2 className="mb-4 text-sm font-semibold uppercase text-brand">
            Author
          </h2>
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
            <ImageUpload
              label="Author Image"
              file={authorFile}
              onChange={setAuthorFile}
            />
          </div>
        </div>        
        {/* Buttons */}
        <div className="flex gap-2">
          <button type="submit" disabled={saving} className="btn-update">
            <Save size={16} />
            {saving ? "Saving..." : "Save"}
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

export default AddBlog;