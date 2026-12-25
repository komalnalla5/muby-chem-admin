import { useEffect, useRef, useState, useMemo } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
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

function EditJob() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [units, setUnits] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const formRef = useRef(null);

   const unitOptions = useMemo(
      () => units.map((b) => ({ value: b.id, label: b.title })),
      [units]
    );

  // load the job and the business unit options together
  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setLoadError("");
        const [jobRes, unitsRes] = await Promise.all([
          api.get(`/career/${id}`),
          api.get("/career/business-units"),
        ]);

        const job = jobRes.data.data;
        let options = unitsRes.data.data;

        // the job's unit may be inactive (not in the dropdown list), so keep it selectable
        if (!options.some((u) => u.id === job.business_unit_id)) {
          options = [
            ...options,
            { id: job.business_unit_id, title: `${job.business_unit || "Current unit"} (inactive)` },
          ];
        }
        setUnits(options);

        setForm({
          job_title: job.job_title || "",
          business_unit_id: String(job.business_unit_id),
          location: job.location || "",
          shift_timing: job.shift_timing || "",
          status: String(job.status),
          sort_order: String(job.sort_order ?? 0),
          job_description: job.job_description || "",
          responsibilities: job.responsibilities || "",
          qualifications: job.qualifications || "",
          experience: job.experience || "",
          skills: job.skills || "",
          technical_knowledge: job.technical_knowledge || "",
        });
      } catch (err) {
        console.error("Load job error:", err);
        setLoadError(err.response?.data?.message || "Failed to load job");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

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

      setTimeout(() => {
        const el = formRef.current?.querySelector(`[data-field="${firstKey}"]`);
        if (!el) return;

        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.querySelector("input, select, textarea")?.focus({ preventScroll: true });
      }, 50);
    };

    const handleSubmit = async (e) => {
      e.preventDefault();
      setErrors({});

     const newErrors = {};
        if (!form.job_title.trim()) newErrors.job_title = "Job title is required";
        if (!form.business_unit_id) newErrors.business_unit_id = "Please select a business unit";
        if (!form.location) newErrors.location = "Job location is required";
        if (isEmptyHtml(form.job_description)) newErrors.job_description = "Job description is required";
        if (isEmptyHtml(form.responsibilities)) newErrors.responsibilities = "Job responsibility is required";
        if (isEmptyHtml(form.qualifications)) newErrors.qualifications = "Job qualification is required";
        if (!form.experience.trim()) newErrors.experience = "Job experience is required";

      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        scrollToFirstError(newErrors);
        return;
      }

      try {
        setSaving(true);
        await api.put(`/career/${id}`, form);
        navigate("/career");
      } catch (err) {
        const message = err.response?.data?.message || "Failed to update job";
        const lower = message.toLowerCase();
        let serverErrors;
          if (lower.includes("already exists")) serverErrors = { job_title: message };
          else if (lower.includes("sort order")) serverErrors = { sort_order: message };
          else if (lower.includes("business unit")) serverErrors = { business_unit_id: message }
          else if (lower.includes("location")) serverErrors = { location: message };
          else if (lower.includes("description")) serverErrors = { job_description: message };
          else if (lower.includes("responsibilit")) serverErrors = { responsibilities: message };
          else if (lower.includes("qualification")) serverErrors = { qualifications: message };
          else if (lower.includes("experience")) serverErrors = { experience: message };
          else serverErrors = { job_title: message };

        setErrors(serverErrors);
        scrollToFirstError(serverErrors);
      } finally {
        setSaving(false);
      }
    };

  if (loading) {
    return <p className="py-10 text-center text-gray-500">Loading...</p>;
  }

  if (loadError) {
    return (
      <div className="py-10 text-center">
        <p className="mb-4 text-red-600">{loadError}</p>
        <Link to="/career" className="text-sm text-brand underline">
          Back to jobs
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-brand">Edit Job</h1>
        <Link
          to="/career"
          className="btn btn-back"
        >
          <ArrowLeft size={16} />
          Back
        </Link>
      </div>

     <form ref={formRef} onSubmit={handleSubmit}>
        {/* Basic details */}
        <div className="mb-4 rounded-lg bg-white p-6 shadow">
          <h2 className="mb-4 text-sm font-semibold uppercase text-brand">Basic Details</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field name="job_title" label="Job Title" required error={errors.job_title}>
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
                min="0"
                className={inputClass(false)}
              />
            </Field>
          </div>
        </div>

        {/* Job content (rich text editors) */}
        <div className="mb-4 rounded-lg bg-white p-6 shadow">
          <h2 className="mb-4 text-sm font-semibold uppercase text-brand">Job Details</h2>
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
            className="btn btn-update"
          >
            <Save size={16} />
            {saving ? "Saving..." : "Update"}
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

export default EditJob;