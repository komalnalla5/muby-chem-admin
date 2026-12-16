import { useState } from "react";
import { Save, X, ArrowLeft } from "lucide-react";
import RichTextEditor from "../../components/RichTextEditor";
import ImageUpload from "../../components/ImageUpload";
import api from "../../services/api";
import { BANNER_URL } from "../../config";

// Manufacturing Add and Edit form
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

const isEmptyHtml = (html) => !html || html.replace(/<[^>]*>/g, "").trim() === "";

// data = saved row (edit mode) or null (add mode)
function ManufacturingForm({ data, onCancel, onSuccess }) {
  const isEdit = Boolean(data?.mfg_banner_title);

  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [existingImage, setExistingImage] = useState(data?.mfg_banner_img || "");

  const [form, setForm] = useState({
    mfg_banner_title: data?.mfg_banner_title ?? "",
    mfg_banner_img_alt_text: data?.mfg_banner_img_alt_text ?? "",
    mfg_description: data?.mfg_description ?? "",
    mfg_explore_title: data?.mfg_explore_title ?? "",
    mfg_youtube_link: data?.mfg_youtube_link ?? "",
    mfg_status: data?.mfg_status ?? 1,
    mfg_meta_title: data?.mfg_meta_title ?? "",
    mfg_meta_keyword: data?.mfg_meta_keyword ?? "",
    mfg_meta_description: data?.mfg_meta_description ?? "",
    mfg_meta_schema: data?.mfg_meta_schema ?? "",
    mfg_meta_canonical: data?.mfg_meta_canonical ?? "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const validate = () => {
    const e = {};
    if (!imageFile && !existingImage) e.image = "Banner image is required";
    if (!form.mfg_banner_title.trim()) e.mfg_banner_title = "Banner title is required";
    if (isEmptyHtml(form.mfg_description)) e.mfg_description = "Description is required";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    try {
      setSaving(true);
      const fd = new FormData();
      Object.entries(form).forEach(([key, value]) => fd.append(key, value ?? ""));
      if (imageFile) fd.append("mfg_banner_img", imageFile);

      await api.post("/about-us/manufacturing", fd);
      onSuccess();
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const card = "mb-4 rounded-lg bg-white p-6 shadow";
  const heading = "mb-4 text-sm font-semibold uppercase text-brand";

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-brand">
          {isEdit ? "Edit" : "Add"} Manufacturing Overview
        </h1>
        <button
          type="button"
          onClick={onCancel}
          className="btn btn-back"
          >
          <ArrowLeft size={16} />
          Back
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        {/* BANNER */}
        <div className={card}>
          <h2 className={heading}>Banner</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <ImageUpload
              label="Banner Image"
              required
              file={imageFile}
              existingUrl={existingImage ? `${BANNER_URL}/${existingImage}` : ""}
              onRemoveExisting={() => setExistingImage("")}
              onChange={(file) => {
                setImageFile(file);
                setErrors({ ...errors, image: "" });
              }}
              error={errors.image}
            />
            <div className="space-y-4">
              <Field label="Banner Title" required error={errors.mfg_banner_title}>
                <input
                  name="mfg_banner_title"
                  value={form.mfg_banner_title}
                  onChange={handleChange}
                  placeholder="e.g. Manufacturing Overview"
                  className={inputClass(errors.mfg_banner_title)}
                />
              </Field>
              <Field label="Banner Image Alt Text">
                <input
                  name="mfg_banner_img_alt_text"
                  value={form.mfg_banner_img_alt_text}
                  onChange={handleChange}
                  placeholder="e.g. manufacturing-banner"
                  className={inputClass(false)}
                />
              </Field>
              <Field label="Status">
                <select
                  name="mfg_status"
                  value={form.mfg_status}
                  onChange={handleChange}
                  className="w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand"
                >
                  <option value={1}>Active</option>
                  <option value={0}>Inactive</option>
                </select>
              </Field>
            </div>
          </div>
        </div>

        {/* CONTENT */}
        <div className={card}>
          <h2 className={heading}>Content</h2>
          <div className="space-y-4">
            <Field label="Description" required error={errors.mfg_description}>
              <RichTextEditor
                value={form.mfg_description}
                onChange={(html) => {
                  setForm({ ...form, mfg_description: html });
                  setErrors({ ...errors, mfg_description: "" });
                }}
                placeholder="Write the manufacturing description."
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Explore Title">
                <input
                  name="mfg_explore_title"
                  value={form.mfg_explore_title}
                  onChange={handleChange}
                  placeholder="e.g. Explore Our Facility"
                  className={inputClass(false)}
                />
              </Field>
              <Field label="YouTube Link">
                <input
                  name="mfg_youtube_link"
                  value={form.mfg_youtube_link}
                  onChange={handleChange}
                  placeholder="https://youtu.be/..."
                  className={inputClass(false)}
                />
              </Field>
            </div>
          </div>
        </div>

        {/* SEO */}
        <div className={card}>
          <h2 className={heading}>SEO Meta</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Meta Title">
              <input name="mfg_meta_title" value={form.mfg_meta_title} onChange={handleChange} className={inputClass(false)} />
            </Field>
            <Field label="Meta Keyword">
              <input name="mfg_meta_keyword" value={form.mfg_meta_keyword} onChange={handleChange} className={inputClass(false)} />
            </Field>
            <Field label="Meta Description">
              <textarea name="mfg_meta_description" value={form.mfg_meta_description} onChange={handleChange} rows="3" className={inputClass(false)} />
            </Field>
            <Field label="Meta Schema">
              <textarea name="mfg_meta_schema" value={form.mfg_meta_schema} onChange={handleChange} rows="3" className={inputClass(false)} />
            </Field>
            <Field label="Canonical Link">
              <textarea name="mfg_meta_canonical" value={form.mfg_meta_canonical} onChange={handleChange} rows="3" className={inputClass(false)} />
            </Field>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded bg-brand px-4 py-2 text-sm text-white hover:bg-brand-dark disabled:opacity-60"
          >
            <Save size={16} />
            {saving ? "Saving..." : isEdit ? "Update" : "Save"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="btn btn-cancel"
          >
            <X size={16} />
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default ManufacturingForm;