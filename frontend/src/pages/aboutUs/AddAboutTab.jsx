import { useState } from "react";
import { Save, X, ArrowLeft, Plus  } from "lucide-react";
import ImageUpload from "../../components/ImageUpload";
import IconPicker from "../../components/IconPicker";
import api from "../../services/api";

// Add one new tab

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

function AddAboutTab({ nextSort, onCancel, onSuccess }) {
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState(null);

  const [form, setForm] = useState({
    title_name: "",
    img_alt: "",
    description: "",
    point_icon: "check",
    sort_order: nextSort,
    status: 1,
  });
  const [points, setPoints] = useState([""]);
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const addPoint = () => setPoints([...points, ""]);
  const removePoint = (i) => setPoints(points.filter((_, idx) => idx !== i));
  const updatePoint = (i, value) =>
    setPoints(points.map((p, idx) => (idx === i ? value : p)));

  const validate = () => {
    const e = {};
    if (!imageFile) e.image = "Tab image is required";
    if (!form.title_name.trim()) e.title_name = "Title name is required";
    if (!form.description.trim()) e.description = "Description is required";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    try {
      setSaving(true);
      const tab = {
        ...form,
        sort_order: Number(form.sort_order),
        status: Number(form.status),
        points,
      };
      const data = new FormData();
      data.append("tabs", JSON.stringify([tab]));
      data.append("tab_images", imageFile);
      await api.post("/about-us/tabs", data);
      onSuccess();
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || "Failed to add tab");
    } finally {
      setSaving(false);
    }
  };
  const card = "mb-4 rounded-lg bg-white p-6 shadow";

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-brand">Add Tab</h1>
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
        <div className={card}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-4">
              <ImageUpload
                label="Tab Image"
                required
                file={imageFile}
                onChange={(file) => {
                  setImageFile(file);
                  setErrors({ ...errors, image: "" });
                }}
                error={errors.image}
              />
              <Field label="Image Alt Text">
                <input
                  name="img_alt"
                  value={form.img_alt}
                  onChange={handleChange}
                  placeholder="e.g. our-mission"
                  className={inputClass(false)}
                />
              </Field>
            </div>
            <div className="space-y-4">
              <Field label="Title Name" required error={errors.title_name}>
                <input
                  name="title_name"
                  value={form.title_name}
                  onChange={handleChange}
                  placeholder="e.g. Our Mission"
                  className={inputClass(errors.title_name)}
                />
              </Field>
              <Field label="Description" required error={errors.description}>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows="4"
                  className={inputClass(errors.description)}
                />
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Sort Order">
                  <input
                    type="number"
                    name="sort_order"
                    value={form.sort_order}
                    onChange={handleChange}
                    className={inputClass(false)}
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
            </div>           
            {/* POINTS */}
            <div className="sm:col-span-2">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <div className="shrink-0 sm:w-60">
                  <Field label="Points Icon">
                    <IconPicker
                      value={form.point_icon}
                      onChange={(name) => setForm({ ...form, point_icon: name })}
                    />
                  </Field>
                </div>
                <div className="min-w-0 flex-1">
                  <label className="mb-1 block text-sm font-medium text-gray-700">Points</label>
                  <div className="space-y-2">
                    {points.map((point, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <input
                          value={point}
                          onChange={(e) => updatePoint(i, e.target.value)}
                          placeholder="e.g. Customer Delight: ..."
                          className={inputClass(false)}
                        />
                        <button
                          type="button"
                          onClick={addPoint}
                          className="btn btn-primary btn-icon"
                          title="Add point"
                        >
                          <Plus size={18} />
                        </button>
                        <button
                          type="button"
                          onClick={() => removePoint(i)}
                          disabled={points.length === 1}
                          className="btn btn-delete btn-icon"
                          title="Remove point"
                        >
                          <X size={18} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving}
            className="btn-update"
            >
            <Save size={16} />
            {saving ? "Saving..." : "Save"}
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

export default AddAboutTab;