import { useState } from "react";
import { useNavigate } from "react-router-dom";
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


function ResearchDevForm({data, onCancel, onSuccess}) {
  const navigate = useNavigate();
  const isEdit = Boolean(data?.rnd_banner_title);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [existingImage, setExistingImage] = useState(data?.rnd_banner_img || ""); 
  const [form, setForm] = useState({
    rnd_banner_img: data?.rnd_banner_img ?? "",
    rnd_banner_img_alt_text: data?.rnd_banner_img_alt_text ?? "",
    rnd_banner_title: data?.rnd_banner_title ?? "",
    rnd_description: data?.rnd_description ?? "",
    rnd_offer_title: data?.rnd_offer_title ?? "",
    rnd_offer_points: data?.rnd_offer_points ?? "",
    rnd_status: data?.rnd_status ?? "",
    rnd_meta_title: data?.rnd_meta_title ?? "",
    rnd_meta_keyword: data?.rnd_meta_keyword ?? "",
    rnd_meta_description: data?.rnd_meta_description ?? "",
    rnd_meta_schema: data?.rnd_meta_schema ?? "",
    rnd_meta_canonical: data?.rnd_meta_canonical ?? "",
    rnd_updated_at: data?.rnd_updated_at ?? "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

    const validate = () => {
    const e = {};
        if (!imageFile && !existingImage) e.image = "Banner image is required";
        if (!form.rnd_banner_title.trim()) e.rnd_banner_title = "Banner title is required";
        if (isEmptyHtml(form.rnd_description)) e.rnd_description = "Description is required";
        if (isEmptyHtml(form.rnd_offer_points)) e.rnd_offer_points = "Offer description is required";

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
        if (imageFile) fd.append("rnd_banner_img", imageFile);
        await api.post("/about-us/researchsave", fd);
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

  return(
   <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-brand">
          {isEdit ? "Edit" : "Add"} Research & Development
        </h1>
        <button
          type="button"
          onClick={() => navigate("/aboutus")}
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
              <Field label="Banner Title" required error={errors.rnd_banner_title}>
                <input
                  name="rnd_banner_title"
                  value={form.rnd_banner_title}
                  onChange={handleChange}
                  placeholder="e.g. Research & Development"
                  className={inputClass(errors.rnd_banner_title)}
                />
              </Field>
              <Field label="Banner Image Alt Text">
                <input
                  name="rnd_banner_img_alt_text"
                  value={form.rnd_banner_img_alt_text}
                  onChange={handleChange}
                  placeholder="e.g. banner-img"
                  className={inputClass(false)}
                />
              </Field>
              <Field label="Status">
                <select
                  name="rnd_status"
                  value={form.rnd_status}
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
        <div className={card }>
          <h2 className={heading}>Description</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
                <Field label="Banner Description" required error={errors.rnd_description}>
                <RichTextEditor
                    value={form.rnd_description}
                    onChange={(html) => {
                    setForm({ ...form, rnd_description: html });
                    setErrors({ ...errors, rnd_description: "" });
                    }}
                    placeholder="At Muby Chem, innovation is powered..."
                />
                </Field>
            </div>
            <div>
                <Field label="Offers Description" required error={errors.rnd_offer_points}>
                <RichTextEditor
                    value={form.rnd_offer_points}
                    onChange={(html) => {
                    setForm({ ...form, rnd_offer_points: html });
                    setErrors({ ...errors, rnd_offer_points: "" });
                    }}
                    placeholder="At Muby Chem, innovation is powered..."
                />
                </Field>
            </div>
            <Field label="Offer Title">
                <input
                  name="rnd_offer_title"
                  value={form.rnd_offer_title}
                  onChange={handleChange}
                  placeholder="e.g. What Our R&D Team Offers:"
                  className={inputClass(false)}
                />
              </Field>
          </div>
           </div>
        {/* SEO */}
        <div className={card}>
          <h2 className={heading}>SEO Meta</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Meta Title">
              <input name="rnd_meta_title" value={form.rnd_meta_title} onChange={handleChange} className={inputClass(false)} />
            </Field>
            <Field label="Meta Keyword">
              <input name="rnd_meta_keyword" value={form.rnd_meta_keyword} onChange={handleChange} className={inputClass(false)} />
            </Field>
            <Field label="Meta Description">
              <textarea name="rnd_meta_description" value={form.rnd_meta_description} onChange={handleChange} rows="3" className={inputClass(false)} />
            </Field>
            <Field label="Meta Schema">
              <textarea name="rnd_meta_schema" value={form.rnd_meta_schema} onChange={handleChange} rows="3" className={inputClass(false)} />
            </Field>
            <Field label="Canonical Link">
              <textarea name="rnd_meta_canonical" value={form.rnd_meta_canonical} onChange={handleChange} rows="3" className={inputClass(false)} />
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


export default ResearchDevForm;