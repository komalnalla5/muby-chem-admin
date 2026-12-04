import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Save, X } from "lucide-react";
import ImageUpload from "../../components/ImageUpload";
import RichTextEditor from "../../components/RichTextEditor";
import { BANNER_URL } from "../../config";
import api from "../../services/api";

// label + input display from here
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

function HomeForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const [imageFile, setImageFile] = useState(null);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [proImageFile, setProImageFile] = useState(null);
  const [existing, setExisting] = useState({ banner_img: "", pro_banner_img: "" });

  const [form, setForm] = useState({
    banner_img_alt_text: "",
    banner_heading: "",
    banner_description: "",
    product_heading: "",
    product_sub_heading: "",
    market_heading: "",
    market_sub_heading: "",
    meta_title: "",
    meta_keyword: "",
    meta_description: "",
    meta_schema: "",
    meta_canonical: "",
    about_us_show: "yes",
    muby_chem_expertise:"",
    pro_alt_text: "",
    pro_heading: "",
    pro_img_description:"",
    pro_meta_title:"",
    pro_meta_keyword:"",
    pro_meta_description:"",
    pro_meta_schema:"",
    pro_meta_canonical:"",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  //Manage edit page
    useEffect(() => {
      if (!isEdit) return;
      const loadHome = async () => {
        try {
          const res = await api.get(`/home/${id}`);
          const row = res.data.data;
          setForm((prev) => {
            const next = { ...prev };
            Object.keys(prev).forEach((key) => {
              next[key] = row[key] ?? "";
            });
            return next;
          });
          setExisting({
            banner_img: row.banner_img || "",
            pro_banner_img: row.pro_banner_img || "",
          });
        } catch (err) {
          console.error("Load home error:", err);
        }
      };
      loadHome();
    }, [id, isEdit]);
    // End

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    if (!form.banner_heading.trim())
      return setErrors({ banner_heading: "Banner heading is required" });

     if (!isEdit && !imageFile)
      return setErrors({ image: "Banner image is required" });

    if (!form.banner_description.replace(/<[^>]*>/g, "").trim())
      return setErrors({ banner_description: "Banner description is required" });

    if (!form.product_heading.trim())
      return setErrors({ product_heading: "Product heading is required" });
    
    if (!form.market_heading.trim())
    return setErrors({ market_heading: "Market heading is required" });
    
    if (!isEdit && !proImageFile)
    return setErrors({ pro_image: "Product banner image is required" });
    
    if (!form.muby_chem_expertise.trim())
    return setErrors({ muby_chem_expertise: "Mubychem expertise is required" });

    try {
      setSaving(true);
      const data = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        data.append(key, value ?? "");
      });
      if (imageFile) data.append("banner_img", imageFile);
      if (proImageFile) data.append("pro_banner_img", proImageFile);

      for (const [key, value] of data.entries()) {
        console.log(key, value);
      }

      // Calling backend route
      if (isEdit) {
        await api.put(`/home/${id}`, data);
      } else {
        await api.post("/home", data);
      }

      navigate("/home");
    } catch (err) {
      console.error("Save home error:", err);
      const message = err.response?.data?.message || "Failed to save home setting";
      setErrors({ banner_heading: message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-brand">
          {isEdit ? "Edit Home Setting" : "Add Home Setting"}
        </h1>
      </div>
      <form onSubmit={handleSubmit}>
        {/* Banner */}
        <div className="mb-4 rounded-lg bg-white p-6 shadow">
          <h2 className="mb-4 text-sm font-semibold uppercase text-brand">
           HOME / Page Settings
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Banner Heading" required error={errors.banner_heading}>
                <input
                  type="text"
                  name="banner_heading"
                  value={form.banner_heading}
                  onChange={handleChange}
                  placeholder="e.g. Empowering Global Health & Industry"
                  className={inputClass(errors.banner_heading)}
                />
              </Field>
              <Field label="Banner Image Alt Text">
                <input
                  type="text"
                  name="banner_img_alt_text"
                  value={form.banner_img_alt_text}
                  onChange={handleChange}
                  placeholder="e.g. pharmaceutical-banner"
                  className={inputClass(false)}
                />
              </Field>
              <Field label="Show About Us">
                <select
                    name="about_us_show"
                    value={form.about_us_show}
                    onChange={handleChange}
                    className={`${inputClass(false)} h-9 py-1`}
                  >
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </Field>
          </div>
          <div className="mt-4 grid items-start gap-5 sm:grid-cols-2">
            <ImageUpload
              label="Banner Image"
              required
              file={imageFile}
              existingUrl={existing.banner_img ? `${BANNER_URL}/${existing.banner_img}` : ""}
              className="h-[300px]"
              onChange={(file) => {
                setImageFile(file);
                setErrors({ ...errors, image: "" });
              }}
              error={errors.image}
            />
            <Field label="Banner Description" required error={errors.banner_description}>
            <div className="h-[230px] [&>*]:!h-full [&_.ql-container]:!h-[calc(100%-50px)] [&_.ql-editor]:!min-h-0 [&_.ql-toolbar]:rounded-t-lg [&_.ql-container]:rounded-b-lg">
                <RichTextEditor
                  value={form.banner_description}
                  onChange={(html) =>
                    setForm({ ...form, banner_description: html })
                  }
                  placeholder="Leading Manufacturer of Specialty..."
                />
              </div>
            </Field>
          </div>
        </div>
        {/* Products + Market */}
        <div className="mb-4 rounded-lg bg-white p-6 shadow">
          <h2 className="mb-4 text-sm font-semibold uppercase text-brand">
           HOME / Products and Market Sections
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Product Heading" required error={errors.product_heading} >
              <input
                type="text"
                name="product_heading"
                value={form.product_heading}
                onChange={handleChange}
                placeholder="e.g. Product Division"
                className={inputClass(false)}
              />
            </Field>
            <Field label="Market Heading" required error={errors.market_heading}>
              <input
                type="text"
                name="market_heading"
                value={form.market_heading}
                onChange={handleChange}
                placeholder="e.g. Markets We Serve"
                className={inputClass(false)}
              />
            </Field>
            <Field label="Product Sub Heading">
              <input
                type="text"
                name="product_sub_heading"
                value={form.product_sub_heading}
                placeholder="e.g. Explore our range of high-quality products."
                onChange={handleChange}
                className={inputClass(false)}
              />
            </Field>
            <Field label="Market Sub Heading">
              <input
                type="text"
                name="market_sub_heading"
                value={form.market_sub_heading}
                onChange={handleChange}
                placeholder="e.g. We serve diverse industries with top-quality solutions tailored..."
                className={inputClass(false)}
              />
            </Field>
          </div>
        </div>

        {/* SEO */}
        <div className="mb-4 rounded-lg bg-white p-6 shadow">
          <h2 className="mb-4 text-sm font-semibold uppercase text-brand">
           Home / Page SEO Meta
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Meta Title">
              <textarea
                type="text"
                name="meta_title"
                value={form.meta_title}
                placeholder="e.g Mubychem Pvt. Ltd.."
                onChange={handleChange}
                rows="3"
                className={inputClass(false)}
              />
            </Field>
            <Field label="Meta Keyword (separate with commas)">
              <textarea
                type="text"
                name="meta_keyword"
                value={form.meta_keyword}
                placeholder="e.g. Mubychem, APIs manufacturer India, chemical company India..."
                onChange={handleChange}
                rows="3"
                className={inputClass(false)}
              />
            </Field>
            <Field label="Meta Description">
              <textarea
                name="meta_description"
                value={form.meta_description}
                onChange={handleChange}
                rows="3"
                className={inputClass(false)}
                placeholder="e.g. Mubychem Pvt. Ltd. is a leading manufacturer of specialty chemicals, pharmaceutical excipients..."
              />
            </Field>
            <Field label="Meta Schema">
              <textarea
                name="meta_schema"
                value={form.meta_schema}
                onChange={handleChange}
                rows="3"
                className={inputClass(false)}
                placeholder="e.g. { &quot;@context&quot;: &quot;https://schema.org&quot;, &quot;name&quot;: &quot;Acetone&quot; }"
              />
            </Field>
            <Field label="Canonical Link">
              <textarea
                name="meta_canonical"
                value={form.meta_canonical}
                onChange={handleChange}
                rows="3"
                className={inputClass(false)}
                placeholder="e.g. https://www.example.com/product-page"
              />
            </Field>
          </div>
        </div>
        {/*  Product Page settings*/}
        <div className="mb-4 rounded-lg bg-white p-6 shadow">
          <h2 className="mb-4 text-sm font-semibold uppercase text-brand">
            Product / Page Settings
          </h2>
          <div className="grid items-start gap-5 sm:grid-cols-2">
            <ImageUpload
              label="Product Banner Image"
              required
              file={proImageFile}
              existingUrl={existing.pro_banner_img ? `${BANNER_URL}/${existing.pro_banner_img}` : ""}
              onChange={(file) => {
                setProImageFile(file);
                setErrors({ ...errors, pro_image: "" });
              }}
              error={errors.pro_image}
            />
            <Field label="Muby Chem Expertise" required error={errors.muby_chem_expertise}>
              <div className="h-[230px] [&>*]:!h-full [&_.ql-container]:!h-[calc(100%-50px)] [&_.ql-editor]:!min-h-0 [&_.ql-toolbar]:rounded-t-lg [&_.ql-container]:rounded-b-lg">
                <RichTextEditor
                  value={form.muby_chem_expertise}
                  onChange={(html) => setForm({ ...form, muby_chem_expertise: html })}
                  placeholder="e.g. Headquartered in Mumbai, India, Muby Chem is a leading global..."
                />
              </div>
            </Field>
          </div>
          <div className="mt-4 grid items-start gap-5 sm:grid-cols-2">
            <div className="space-y-4">
              <Field label="Product Image Alt Text">
                <input
                  type="text"
                  name="pro_alt_text"
                  value={form.pro_alt_text}
                  onChange={handleChange}
                  placeholder="e.g. banner-img"
                  className={inputClass(false)}
                />
              </Field>
              <Field label="Product Heading">
                <input
                  type="text"
                  name="pro_heading"
                  value={form.pro_heading}
                  onChange={handleChange}
                  placeholder="e.g. All Products"
                  className={inputClass(false)}
                />
              </Field>
            </div>
            <Field label="Image Description">
              <textarea
                name="pro_img_description"
                value={form.pro_img_description}
                onChange={handleChange}
                rows="5"
                placeholder="e.g. IP/BP/PH.EUR/USP/JP/FCC"
                className={inputClass(false)}
              />
            </Field>
          </div>
        </div>
        {/* product seo setting */}
        <div className="mb-4 rounded-lg bg-white p-6 shadow">
          <h2 className="mb-4 text-sm font-semibold uppercase text-brand">
           Product / Page SEO Meta
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Meta Title">
              <textarea
                type="text"
                name="pro_meta_title"
                value={form.pro_meta_title}
                placeholder="e.g Mubychem Pvt. Ltd.."
                onChange={handleChange}
                rows="3"
                className={inputClass(false)}
              />
            </Field>
            <Field label="Meta Keyword (separate with commas)">
              <textarea
                type="text"
                name="pro_meta_keyword"
                value={form.pro_meta_keyword}
                placeholder="e.g. Mubychem, APIs manufacturer India, chemical company India..."
                onChange={handleChange}
                rows="3"
                className={inputClass(false)}
              />
            </Field>
            <Field label="Meta Description">
              <textarea
                name="pro_meta_description"
                value={form.pro_meta_description}
                onChange={handleChange}
                rows="3"
                className={inputClass(false)}
                placeholder="e.g. Mubychem Pvt. Ltd. is a leading manufacturer of specialty chemicals, pharmaceutical excipients..."
              />
            </Field>
            <Field label="Meta Schema">
              <textarea
                name="pro_meta_schema"
                value={form.pro_meta_schema}
                onChange={handleChange}
                rows="3"
                className={inputClass(false)}
                placeholder="e.g. { &quot;@context&quot;: &quot;https://schema.org&quot;, &quot;name&quot;: &quot;Acetone&quot; }"
              />
            </Field>
            <Field label="Canonical Link">
              <textarea
                name="pro_meta_canonical"
                value={form.pro_meta_canonical}
                onChange={handleChange}
                rows="3"
                className={inputClass(false)}
                placeholder="e.g. https://www.example.com/product-page"
              />
            </Field>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-2">
         <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 rounded bg-brand px-4 py-2 text-sm text-white hover:bg-brand-dark disabled:opacity-60"
        >
          <Save size={16} />
          {saving ? "Saving..." : isEdit ? "Update" : "Save"}
        </button>
          <Link
            to="/home"
            className="flex items-center gap-2 rounded border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
          >
            <X size={16} />
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

export default HomeForm;