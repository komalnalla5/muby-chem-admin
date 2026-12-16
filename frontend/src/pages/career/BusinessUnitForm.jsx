import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Save, X, ArrowLeft } from "lucide-react";
import api from "../../services/api";

const emptyForm = {
  title: "",
  description: "",
  status: "1",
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

// one page for both:  /business-units/add   and   /business-units/edit/:id
function BusinessUnitForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const navigate = useNavigate();
  const [match, setMatch] = useState({ title: "", exact: null, similar: [] });
  const trimmedTitle = form.title.trim();

  const current =
    match.title === trimmedTitle
      ? match
      : { exact: null, similar: [] };

  // edit mode: load the record
  useEffect(() => {
    if (!isEdit) return;
    const loadUnit = async () => {
      try {
        const res = await api.get(`/business-units/${id}`);
        const u = res.data.data;
        setForm({
          title: u.title || "",
          description: u.description || "",
          status: String(u.status),
        });
      } catch (err) {
        setErrors({
          title: err.response?.data?.message || "Failed to load business unit",
        });
      } finally {
        setLoading(false);
      }
    };

    loadUnit();
  }, [id, isEdit]);

    useEffect(() => {
  if (trimmedTitle.length < 3) return;

  let cancelled = false;

  const timer = setTimeout(async () => {
    try {
      const res = await api.get("/business-units/similar", {
        params: { title: trimmedTitle, excludeId: id || undefined },
      });
      if (!cancelled) setMatch({ title: trimmedTitle, ...res.data.data });
    } catch {
      // suggestion only, never block on failure
      if (!cancelled) setMatch({ title: trimmedTitle, exact: null, similar: [] });
    }
  }, 400);

  return () => {
    cancelled = true;
    clearTimeout(timer);
  };
}, [trimmedTitle, id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    if (!form.title.trim()) {
      return setErrors({ title: "Title is required" });
    }

      if (current.exact) {
      return setErrors({ title: `"${current.exact.title}" already exists. Please use a different name.` });
    }

    try {
      setSaving(true);
      if (isEdit) await api.put(`/business-units/${id}`, form);
      else await api.post("/business-units", form);
      navigate("/business-units");
    } catch (err) {
      const message = err.response?.data?.message || "Failed to save business unit";
      setErrors({ title: message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-brand">
          {isEdit ? "Edit Business Unit" : "Add Business Unit"}
        </h1>
        <div className="flex gap-2">
          <Link
            to="/business-units"
            className="flex items-center gap-2 rounded border border-gray-300 px-4 py-2 text-sm font-bold text-white hover:bg-gray-100 bg-[#8d8484]"
          >
            <ArrowLeft size={16} />
            Back
          </Link>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-gray-500">Loading...</p>
      ) : (
        <form onSubmit={handleSubmit}>
          {/* Basic details */}
          <div className="mb-4 rounded-lg bg-white p-6 shadow">
            <h2 className="mb-4 text-sm font-semibold uppercase text-brand">
              Basic Details
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
             <Field label="Title" required error={errors.title}>
                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Sales & Marketing"
                  className={inputClass(errors.title || current.exact)}
                />

                {current.exact && !errors.title && (
                  <p className="mt-1 text-sm text-red-600">
                    "{current.exact.title}" already exists. Please use a different name.
                  </p>
                )}

                {!current.exact && current.similar.length > 0 && (
                  <p className="mt-1 rounded border border-amber-300 bg-amber-50 px-2 py-1 text-sm text-amber-800">
                    Similar business unit already exists:{" "}
                    <strong>{current.similar.map((s) => s.title).join(", ")}</strong>.
                    You can still create another one, but not with the exact same name.
                  </p>
                )}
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
              <div className="sm:col-span-2">
                <Field label="Description" error={errors.description}>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows="4"
                    placeholder="Short description of this department"
                    className={inputClass(errors.description)}
                  />
                </Field>
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving || Boolean(match.exact)}
              className="flex items-center gap-2 rounded bg-brand px-4 py-2 text-sm text-white hover:bg-brand-dark disabled:opacity-60"
            >
              <Save size={16} />
              {saving ? "Saving..." : isEdit ? "Update" : "Save"}
            </button>
            <Link
              to="/business-units"
              className="flex items-center gap-2 rounded border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
            >
              <X size={16} />
              Cancel
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}

export default BusinessUnitForm;