import { useState } from "react";
import { Save, X, ArrowLeft } from "lucide-react";
import RichTextEditor from "../../components/RichTextEditor";
import ImageUpload from "../../components/ImageUpload";
import api from "../../services/api";
import { BANNER_URL } from "../../config";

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

function EditAboutUs({ about, onCancel, onSuccess }) {
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [heroImageFile, setHeroImageFile] = useState(null);
  const [globalImageFile, setGlobalImageFile] = useState(null);
  const [heroExisting, setHeroExisting] = useState(about.hero_image || "");
  const [globalExisting, setGlobalExisting] = useState(about.global_reach_image || "");
  const [form, setForm] = useState({
    hero_title: about.hero_title ?? "",
    hero_img_alt_text: about.hero_img_alt_text ?? "",
    why_choose_title: about.why_choose_title ?? "",
    intro_content: about.intro_content ?? "",
    video_url: about.video_url ?? "",
    global_reach_text: about.global_reach_text ?? "",
    global_reach_img_alt_text: about.global_reach_img_alt_text ?? "",
    status: about.status ?? 1,
    meta_title: about.meta_title ?? "",
    meta_keyword: about.meta_keyword ?? "",
    meta_description: about.meta_description ?? "",
    meta_schema: about.meta_schema ?? "",
    meta_canonical: about.meta_canonical ?? "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const validate = () => {
    const e = {};
    if (!heroImageFile && !heroExisting) e.hero_image = "Banner image is required";
    if (!globalImageFile && !globalExisting) e.global_image = "Global image is required";
    if (!form.hero_title.trim()) e.hero_title = "Banner title is required";
    if (isEmptyHtml(form.intro_content)) e.intro_content = "Intro content is required";
    if (!form.video_url.trim()) e.video_url = "Video URL is required";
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
      const data = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        data.append(key, value ?? "");
      });

      // send an image only if the admin picked a new one
      if (heroImageFile) data.append("hero_image", heroImageFile);
      if (globalImageFile) data.append("global_reach_image", globalImageFile);
      await api.put(`/about-us/${about.id}`, data);
      onSuccess();
      } catch (error) {
        console.log(error);
        alert(error.response?.data?.message || "Failed to update");
      } finally {
        setSaving(false);
      }
    };
  const card = "mb-4 rounded-lg bg-white p-6 shadow";
  const heading = "mb-4 text-sm font-semibold uppercase text-brand";

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-brand">Edit About Us</h1>
        <button
          type="button"
          onClick={onCancel}
          className="flex items-center gap-2 rounded border border-gray-300 bg-[#8d8484] px-4 py-2 text-sm font-bold text-white hover:bg-gray-100"
        >
          <ArrowLeft size={16} />
          Back
        </button>
      </div>
      <form onSubmit={handleSubmit}>
        {/* HERO */}
        <div className={card}>
          <h2 className={heading}>Hero Section</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <ImageUpload
              label="Banner Image"
              required
              file={heroImageFile}
              existingUrl={heroExisting ? `${BANNER_URL}/${heroExisting}` : ""}
              onRemoveExisting={() => setHeroExisting("")}
              onChange={(file) => {
                setHeroImageFile(file);
                setErrors({ ...errors, hero_image: "" });
              }}
              error={errors.hero_image}
            />
            <div className="space-y-4">
              <Field label="Banner Title" required error={errors.hero_title}>
                <input
                  name="hero_title"
                  value={form.hero_title}
                  onChange={handleChange}
                  className={inputClass(errors.hero_title)}
                />
              </Field>
              <Field label="Banner Image Alt Text">
                <input
                  name="hero_img_alt_text"
                  value={form.hero_img_alt_text}
                  onChange={handleChange}
                  className={inputClass(false)}
                />
              </Field>
              <Field label="Why Choose Title">
                <input
                  name="why_choose_title"
                  value={form.why_choose_title}
                  onChange={handleChange}
                  className={inputClass(false)}
                />
              </Field>
            </div>
          </div>
        </div>

        {/* INTRO + VIDEO */}
        <div className={card}>
          <h2 className={heading}>Intro & Video</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-4">
              <Field label="Intro Content" required error={errors.intro_content}>
                <RichTextEditor
                  value={form.intro_content}
                  onChange={(html) => {
                    setForm({ ...form, intro_content: html });
                    setErrors({ ...errors, intro_content: "" });
                  }}
                />
              </Field>
              <Field label="Video URL" required error={errors.video_url}>
                <input
                  name="video_url"
                  value={form.video_url}
                  onChange={handleChange}
                  className={inputClass(errors.video_url)}
                />
              </Field>
              <Field label="Status">
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className="w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand"
                >
                  <option value={1}>Active</option>
                  <option value={0}>Inactive</option>
                </select>
              </Field>
            </div>

            <div className="space-y-4">
              <ImageUpload
                label="Global Image"
                required
                file={globalImageFile}
                existingUrl={globalExisting ? `${BANNER_URL}/${globalExisting}` : ""}
                onRemoveExisting={() => setGlobalExisting("")}
                onChange={(file) => {
                  setGlobalImageFile(file);
                  setErrors({ ...errors, global_image: "" });
                }}
                error={errors.global_image}
              />
              <Field label="Global Image Alt Text">
                <input
                  name="global_reach_img_alt_text"
                  value={form.global_reach_img_alt_text}
                  onChange={handleChange}
                  className={inputClass(false)}
                />
              </Field>
              <Field label="Global Reach Text">
                <input
                  name="global_reach_text"
                  value={form.global_reach_text}
                  onChange={handleChange}
                  className={inputClass(false)}
                />
              </Field>
            </div>
          </div>
        </div>

        {/* SEO META */}
        <div className={card}>
          <h2 className={heading}>SEO Meta</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Meta Title">
              <input name="meta_title" value={form.meta_title} onChange={handleChange} className={inputClass(false)} />
            </Field>
            <Field label="Meta Keyword">
              <input name="meta_keyword" value={form.meta_keyword} onChange={handleChange} className={inputClass(false)} />
            </Field>
            <Field label="Meta Description">
              <textarea name="meta_description" value={form.meta_description} onChange={handleChange} rows="3" className={inputClass(false)} />
            </Field>
            <Field label="Meta Schema">
              <textarea name="meta_schema" value={form.meta_schema} onChange={handleChange} rows="3" className={inputClass(false)} />
            </Field>
            <Field label="Canonical Link">
              <textarea name="meta_canonical" value={form.meta_canonical} onChange={handleChange} rows="3" className={inputClass(false)} />
            </Field>
          </div>
        </div>

        {/* BUTTONS */}
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded bg-brand px-4 py-2 text-sm text-white hover:bg-brand-dark disabled:opacity-60"
          >
            <Save size={16} />
            {saving ? "Saving..." : "Update"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="flex items-center gap-2 rounded border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
          >
            <X size={16} />
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default EditAboutUs;