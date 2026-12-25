import { useEffect,  useRef, useState,useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Save, X, ArrowLeft } from "lucide-react";
import api from "../../services/api";
import RichTextEditor from "../../components/RichTextEditor";
import SearchableSelect from "../../components/SearchableSelect";

const emptyForm = {
  job_title: "",
  business_unit_id: "",
  location: "",
  shift_timing: "",
  status: "1",
  sort_order: "1",
  job_description: "",
  responsibilities: "",
  qualifications: "",
  experience: "",
  skills: "",
  technical_knowledge: "",
};

function Field({ name, label, required, error, children }) {
  return (
    <div data-field={name} className="min-w-0">
      <label className="mb-1 block text-sm font-medium text-gray-700">
        {label} {required && <span className="text-red-600">*</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}

function EditorField({ name, label, required, error, value, onChange, placeholder }) {
  return (
    <Field name={name} label={label} required={required} error={error}>
      <div className={`rounded bg-white [&_.ql-editor]:min-h-[150px] ${error ? "ring-1 ring-red-500" : ""}`}>
        <RichTextEditor value={value} onChange={onChange} placeholder={placeholder} />
      </div>
    </Field>
  );
}

// true when a Quill editor holds no real text (same rule as the backend)
const isEmptyHtml = (html) =>
  !(html || "").replace(/<[^>]*>/g, "").replace(/&nbsp;/g, "").trim();

const inputClass = (hasError) =>
  `w-full rounded border px-3 py-2 text-sm outline-none focus:border-brand ${
    hasError ? "border-red-500" : "border-gray-300"
  }`;

function AddJob() {
  const [form, setForm] = useState(emptyForm);
  const [units, setUnits] = useState([]);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [sortInfo, setSortInfo] = useState({ next: 1, gap: null });
  const navigate = useNavigate();
  const formRef = useRef(null);

  const unitOptions = useMemo(
    () => units.map((b) => ({ value: b.id, label: b.title })),
    [units]
  );
  // load business units for the dropdown
  useEffect(() => {
    const loadUnits = async () => {
      try {
        const res = await api.get("/career/business-units");
        setUnits(res.data.data);
      } catch (err) {
        console.error("Load business units error:", err);
      }
    };

        loadUnits();
  }, []);

  // suggest a sort order: pre-fill the next number, remember a gap if there is one
  useEffect(() => {
    const loadSortOrder = async () => {
      try {
        const res = await api.get("/career/sort-order-suggestions");
        const { next, gap } = res.data.data;
        setSortInfo({ next, gap });
        setForm((prev) => ({ ...prev, sort_order: String(next) }));
      } catch (err) {
        console.error("Load sort order error:", err);
      }
    };

    loadSortOrder();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: "" });
  };

  // Quill editors give us the html value directly (no event)
  const handleEditor = (name) => (html) => {
    setForm((prev) => ({ ...prev, [name]: html }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  // Fields in the order they appear on the page
   const FIELD_ORDER = [
      "job_title",
      "business_unit_id",
      "location",
      "sort_order",
      "job_description",
      "responsibilities",
      "qualifications",
      "experience",
    ];

    const scrollToFirstError = (errs) => {
      const firstKey = FIELD_ORDER.find((key) => errs[key]);
      if (!firstKey) return;

      // wait for React to render the error messages first
      requestAnimationFrame(() => {
        const el = formRef.current?.querySelector(`[data-field="${firstKey}"]`);
        if (!el) return;

        el.scrollIntoView({ behavior: "smooth", block: "center" });

        // focus the input/select if there is one (Quill editors are skipped)
        const focusable = el.querySelector("input, select, textarea");
        focusable?.focus({ preventScroll: true });
      });
    };

    const handleSubmit = async (e) => {
      e.preventDefault();
      setErrors({});

      const newErrors = {};
          if (!form.job_title.trim()) newErrors.job_title = "Job title is required";
          if (!form.business_unit_id) newErrors.business_unit_id = "Please select a business unit";
          if (isEmptyHtml(form.job_description)) newErrors.job_description = "Job description is required";
          if (isEmptyHtml(form.responsibilities)) newErrors.responsibilities = "Job responsibility is required";
          if (isEmptyHtml(form.qualifications)) newErrors.qualifications = "Job qualification is required";
          if (!form.experience.trim()) newErrors.experience = "Job experience is required";
          if (!form.location.trim()) newErrors.location = "Job location is required";

      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        scrollToFirstError(newErrors);
        return;
      }

      try {
        setSaving(true);
        await api.post("/career", form);
        navigate("/career");
      } catch (err) {
        const message = err.response?.data?.message || "Failed to save job";
        const lower = message.toLowerCase();
        let serverErrors;
         if (lower.includes("already exists")) serverErrors = { job_title: message };
          else if (lower.includes("sort order")) serverErrors = { sort_order: message };
          else if (lower.includes("business unit")) serverErrors = { business_unit_id: message }
          else if (lower.includes("description")) serverErrors = { job_description: message };
          else if (lower.includes("responsibilit")) serverErrors = { responsibilities: message };
          else if (lower.includes("qualification")) serverErrors = { qualifications: message };
          else if (lower.includes("experience")) serverErrors = { experience: message };
          else if (lower.includes("location")) serverErrors = { location: message };
          else serverErrors = { job_title: message };

        setErrors(serverErrors);
        scrollToFirstError(serverErrors);
      } finally {
        setSaving(false);
      }
    };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-brand">Add Job</h1>
        <div className="flex gap-2">
          <Link
            to="/career"
            className="btn btn-back"
          >
            <ArrowLeft size={16} />
            Back
          </Link>
        </div>
      </div>

      <form ref={formRef} onSubmit={handleSubmit}>
        {/* Basic details */}
        <div className="mb-4 rounded-lg bg-white p-6 shadow">
          <h2 className="mb-4 text-sm font-semibold uppercase text-brand">
            Basic Details
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field  name="job_title"  label="Job Title" required error={errors.job_title}>
              <input
                type="text"
                name="job_title"
                value={form.job_title}
                onChange={handleChange}
                placeholder="e.g. Sales Manager"
                className={inputClass(errors.job_title)}
              />
            </Field>
            <Field name="business_unit_id" label="Business Unit" required error={errors.business_unit_id}>
              <SearchableSelect
                name="business_unit_id"
                value={form.business_unit_id}
                onChange={handleChange}
                options={unitOptions}
                allLabel="Select business unit"
                placeholder="Search business unit..."
                className={`${inputClass(errors.business_unit_id)} bg-white`}
              />
            </Field>
            <Field name="location" label="Location" required error={errors.location}>
              <input
                type="text"
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="e.g. Mumbai, India"
                className={inputClass(errors.location)}
              />
            </Field>
            <Field label="Shift Timing">
              <input
                type="text"
                name="shift_timing"
                value={form.shift_timing}
                onChange={handleChange}
                placeholder="e.g. 9:30 AM - 6:30 PM"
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
                <option value="1">Active</option>
                <option value="0">Inactive</option>
              </select>
            </Field>
            <Field name="sort_order" label="Sort Order" error={errors.sort_order}>
              <input
                type="number"
                name="sort_order"
                value={form.sort_order}
                onChange={handleChange}
                min="1"
                className={inputClass(false)}
              />
              {sortInfo.gap !== null && (
                <div className="mt-2 flex flex-wrap gap-2 text-xs">
                  {[
                    { label: `Next number (${sortInfo.next})`, value: sortInfo.next },
                    { label: `Fill gap (${sortInfo.gap})`, value: sortInfo.gap },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, sort_order: String(opt.value) }))}
                      className={`rounded border px-2 py-1 ${
                        String(opt.value) === String(form.sort_order)
                          ? "border-brand bg-brand text-white"
                          : "border-gray-300 text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </Field>
          </div>
        </div>

        {/* Job content (rich text editors) */}
        <div className="mb-4 rounded-lg bg-white p-6 shadow">
          <h2 className="mb-4 text-sm font-semibold uppercase text-brand">
            Job Details
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            <EditorField
              name="job_description"
              label="Job Description"
              required
              value={form.job_description}
              onChange={handleEditor("job_description")}
              placeholder="Enter the job description and key details about this position."
              error={errors.job_description}
            />
            <EditorField
              name="responsibilities"
              label="Responsibilities"
              required
              value={form.responsibilities}
              onChange={handleEditor("responsibilities")}
              placeholder='Enter key responsibilities for this position...'
              error={errors.responsibilities}
            />
            <EditorField
              name="qualifications"
              label="Qualifications"
              required
              value={form.qualifications}
              onChange={handleEditor("qualifications")}
              placeholder='Enter required educational qualifications...'
              error={errors.qualifications}
            />
            <Field name="experience" label="Experience" required error={errors.experience}>
              <textarea
                name="experience"
                value={form.experience}
                onChange={handleChange}
                rows={8}
                placeholder="e.g. 2-4 years of experience in sales"
                className={`${inputClass(errors.experience)} resize-y`}
              />
            </Field>
            <EditorField
              label="Skills"
              value={form.skills}
              onChange={handleEditor("skills")}
              placeholder='Enter required skills for this position...'
            />
            <EditorField
              label="Technical Knowledge"
              value={form.technical_knowledge}
              onChange={handleEditor("technical_knowledge")}
              placeholder='Enter required technical knowledge and expertise...'
            />
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving}
            className="btn-update"
          >
            <Save size={16} />
            {saving ? "Saving..." : "Save"}
          </button>
          <Link
            to="/career"
            className="btn btn-cancel"
          >
            <X size={16} />
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

export default AddJob;