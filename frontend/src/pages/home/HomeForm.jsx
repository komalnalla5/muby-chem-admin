import { useEffect, useRef, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Save, X } from "lucide-react";
import ImageUpload from "../../components/ImageUpload";
import RichTextEditor from "../../components/RichTextEditor";
import { BANNER_URL } from "../../config";
import api from "../../services/api";
import CareerSettingsFields, { careerErrorKey } from "../career/CareerSettingsFields";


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

  const emptyCareer = {
  hero_title: "",
  hero_subtitle: "",
  hero_img_alt_text: "",
  career_header: "",
  career_content: "",
  certified_img_alt_text: "",
  apply_img_alt_text: "",
  receiver_email: "",
  cc_email: "", 
  meta_title: "",
  meta_keyword: "",
  meta_description: "",
  meta_schema: "",
  meta_canonical: "",
};
const emptyCareerImages = { hero_image: "", certified_image: "", apply_image: "" };
const emptyCareerFiles = { hero_image: null, certified_image: null, apply_image: null };

function HomeForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const [imageFile, setImageFile] = useState(null);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [proImageFile, setProImageFile] = useState(null);
  const [blogImageFile, setBlogImageFile] = useState(null);
  const [eventImageFile, setEventImageFile] = useState(null);
  const [existing, setExisting] = useState({
  banner_img: "", pro_banner_img: "", blog_banner_img: "", event_banner_img: "",
});
  const [career, setCareer] = useState(emptyCareer);
  const [careerExisting, setCareerExisting] = useState(emptyCareerImages);
  const [careerFiles, setCareerFiles] = useState(emptyCareerFiles);
  const [careerState, setCareerState] = useState("loading"); // loading | ready | failed
  const formRef = useRef(null);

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
    blog_banner_alt_txt: "",
    blog_banner_heading: "",
    blog_banner_title: "",
    blog_meta_title: "",
    blog_meta_keyword: "",
    blog_meta_description: "",
    blog_meta_schema: "",
    blog_meta_canonical: "",
    event_banner_heading: "",
    event_banner_sub_heading: "",
    event_meta_title: "",
    event_meta_keyword: "",
    event_meta_description: "",
    event_meta_schema: "",
    event_meta_canonical: "",
    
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
            blog_banner_img: row.blog_banner_img || "",
            event_banner_img: row.event_banner_img || "",
          });
        } catch (err) {
          console.error("Load home error:", err);
        }
      };
      loadHome();
    }, [id, isEdit]);
    // End

  // career settings are a single row, so load them on the Add page too
  useEffect(() => {
  const loadCareer = async () => {
    try {
      const res = await api.get("/career-page");
      const row = res.data.data; // null until the first save
      if (row) {
        setCareer((prev) => {
          const next = { ...prev };
          Object.keys(prev).forEach((key) => {
            next[key] = row[key] != null ? String(row[key]) : "";
          });
          return next;
        });
        setCareerExisting({
          hero_image: row.hero_image || "",
          certified_image: row.certified_image || "",
          apply_image: row.apply_image || "",
        });
      }
      setCareerState("ready");
    } catch (err) {
      console.error("Load career page error:", err);
      setCareerState("failed");
    }
  };
  loadCareer();
}, []);

const handleCareerChange = (e) => {
  const { name, value } = e.target;
  setCareer((prev) => ({ ...prev, [name]: value }));
  setErrors((prev) => ({ ...prev, [careerErrorKey(name)]: "" }));
};

const handleCareerEditor = (html) => {
  setCareer((prev) => ({ ...prev, career_content: html }));
};

const handleCareerFile = (name) => (file) => {
  setCareerFiles((prev) => ({ ...prev, [name]: file }));
  setErrors((prev) => ({ ...prev, [careerErrorKey(name)]: "" }));
};

// the page is long, so jump to the first error
const scrollToError = () => {
  setTimeout(() => {
    formRef.current
      ?.querySelector("p.text-red-600")
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, 50);
};

const stripTags = (html) => (html || "").replace(/<[^>]*>/g, "").trim();

const validate = () => {
  const found = {};
  if (!form.banner_heading.trim()) found.banner_heading = "Banner heading is required";
  if (!isEdit && !imageFile) found.image = "Banner image is required";
  if (!stripTags(form.banner_description)) found.banner_description = "Banner description is required";
  if (!form.product_heading.trim()) found.product_heading = "Product heading is required";
  if (!form.market_heading.trim()) found.market_heading = "Market heading is required";
  if (!isEdit && !proImageFile) found.pro_image = "Product banner image is required";
  if (!stripTags(form.muby_chem_expertise)) found.muby_chem_expertise = "Mubychem expertise is required";
   // blog section
  if (!form.blog_banner_heading.trim()) found.blog_banner_heading = "Blog banner heading is required";
  if (!existing.blog_banner_img && !blogImageFile) found.blog_image = "Blog banner image is required";
  // career section
  if (!career.hero_title.trim()) found.career_hero_title = "Career hero title is required";
  if (!careerExisting.hero_image && !careerFiles.hero_image) {
    found.career_hero_image = "Career hero image is required";
  }
  if (career.receiver_email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(career.receiver_email.trim())) {
    found.career_receiver_email = "Enter a valid email address";
  }
  if (!form.event_banner_heading.trim()) found.event_banner_heading = "Event banner heading is required";
  if (!existing.event_banner_img && !eventImageFile) found.event_image = "Event banner image is required";

   if (career.cc_email.trim()) {
    const ccValid = career.cc_email
      .split(",")
      .map((e) => e.trim())
      .filter(Boolean)
      .every((e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e));
    if (!ccValid) found.career_cc_email = "Enter valid email address(es), separated by commas";
  }

    return found;
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  setErrors({});

  const found = validate();
  if (Object.keys(found).length > 0) {
    setErrors(found);
    scrollToError();
    return;
  }

  try {
    setSaving(true);
    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => data.append(key, value ?? ""));
    Object.entries(career).forEach(([key, value]) => {
      data.append(key.startsWith("meta_") ? `career_${key}` : key, value ?? "");
    });

    if (imageFile) data.append("banner_img", imageFile);
    if (proImageFile) data.append("pro_banner_img", proImageFile);
    if (blogImageFile) data.append("blog_banner_img", blogImageFile);
    if (eventImageFile) data.append("event_banner_img", eventImageFile);

    Object.entries(careerFiles).forEach(([key, file]) => {
      if (file) data.append(key, file);
    });

    if (isEdit) {
      await api.put(`/home/${id}`, data);
    } else {
      await api.post("/home", data);
    }
    navigate("/home");
  } catch (err) {
    console.error("Save home error:", err);
    const { message, field } = err.response?.data || {};
    setErrors({ [field || "banner_heading"]: message || "Failed to save home setting" });
    scrollToError();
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
      <form ref={formRef} onSubmit={handleSubmit}>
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
         <h1 className="text-2xl font-bold text-brand mb-3">
          {isEdit ? "Edit Product Setting" : "Add Product Setting"}
        </h1>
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

        <h1 className="text-2xl font-bold text-brand mb-3">
          {isEdit ? "Edit Career Setting" : "Add Career Setting"}
        </h1>
        {/* Career page settings */}
          <CareerSettingsFields
            career={career}
            files={careerFiles}
            existing={careerExisting}
            errors={errors}
            onChange={handleCareerChange}
            onEditor={handleCareerEditor}
            onFile={handleCareerFile}
          />
          {careerState === "failed" && (
            <div className="mb-4 rounded border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
              Could not load the career page settings, so saving is disabled to protect them.
              Refresh the page and try again.
            </div>
          )}

          {/* Blog page settings */}
         <h1 className="text-2xl font-bold text-brand mb-3">
          {isEdit ? "Edit Blog Setting" : "Add Blog Setting"}
        </h1>
        <div className="mb-4 rounded-lg bg-white p-6 shadow">
          <h2 className="mb-4 text-sm font-semibold uppercase text-brand">
            BLOG / Page Settings
          </h2>
          <div className="grid items-start gap-5 sm:grid-cols-2">
            <ImageUpload
              label="Blog Banner Image"
              required
              file={blogImageFile}
              existingUrl={existing.blog_banner_img ? `${BANNER_URL}/${existing.blog_banner_img}` : ""}
              className="h-[300px]"
              onChange={(file) => {
                setBlogImageFile(file);
                setErrors((prev) => ({ ...prev, blog_image: "" }));
              }}
              error={errors.blog_image}
            />
            <div className="space-y-4">
              <Field label="Banner Heading" required error={errors.blog_banner_heading}>
                <input
                  type="text"
                  name="blog_banner_heading"
                  value={form.blog_banner_heading}
                  onChange={handleChange}
                  placeholder="e.g. Blogs"
                  className={inputClass(errors.blog_banner_heading)}
                />
              </Field>
              <Field label="Banner Title">
                <input
                  type="text"
                  name="blog_banner_title"
                  value={form.blog_banner_title}
                  onChange={handleChange}
                  placeholder="e.g. Muby Chem Private Limited"
                  className={inputClass(false)}
                />
              </Field>
              <Field label="Banner Image Alt Text">
                <input
                  type="text"
                  name="blog_banner_alt_txt"
                  value={form.blog_banner_alt_txt}
                  onChange={handleChange}
                  placeholder="e.g. blog-banner-img"
                  className={inputClass(false)}
                />
              </Field>
            </div>
          </div>
        </div>
        <div className="mb-4 rounded-lg bg-white p-6 shadow">
          <h2 className="mb-4 text-sm font-semibold uppercase text-brand">
            Blog / Page SEO Meta
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Meta Title">
              <textarea
                name="blog_meta_title"
                value={form.blog_meta_title}
                onChange={handleChange}
                rows="3"
                placeholder="e.g. Blogs | Mubychem Pvt. Ltd."
                className={inputClass(false)}
              />
            </Field>
            <Field label="Meta Keyword (separate with commas)">
              <textarea
                name="blog_meta_keyword"
                value={form.blog_meta_keyword}
                onChange={handleChange}
                rows="3"
                placeholder="e.g. Mubychem blog, chemical industry news..."
                className={inputClass(false)}
              />
            </Field>
            <Field label="Meta Description">
              <textarea
                name="blog_meta_description"
                value={form.blog_meta_description}
                onChange={handleChange}
                rows="3"
                placeholder="e.g. Read the latest articles from Mubychem..."
                className={inputClass(false)}
              />
            </Field>
            <Field label="Meta Schema">
              <textarea
                name="blog_meta_schema"
                value={form.blog_meta_schema}
                onChange={handleChange}
                rows="3"
                placeholder="e.g. { &quot;@context&quot;: &quot;https://schema.org&quot;, &quot;name&quot;: &quot;Blogs&quot; }"
                className={inputClass(false)}
              />
            </Field>
            <Field label="Canonical Link">
              <textarea
                name="blog_meta_canonical"
                value={form.blog_meta_canonical}
                onChange={handleChange}
                rows="3"
                placeholder="e.g. https://www.example.com/blogs"
                className={inputClass(false)}
              />
            </Field>
          </div>
        </div>
        {/* end blog*/}

        {/* event */}
        {/* Event page settings */}
          <h1 className="text-2xl font-bold text-brand mb-3">
            {isEdit ? "Edit Event Setting" : "Add Event Setting"}
          </h1>
          <div className="mb-4 rounded-lg bg-white p-6 shadow">
            <h2 className="mb-4 text-sm font-semibold uppercase text-brand">
              Event / Page Settings
            </h2>
            <div className="grid items-start gap-5 sm:grid-cols-2">
              <ImageUpload
                label="Event Banner Image"
                required
                file={eventImageFile}
                existingUrl={existing.event_banner_img ? `${BANNER_URL}/${existing.event_banner_img}` : ""}
                className="h-[300px]"
                onChange={(file) => {
                  setEventImageFile(file);
                  setErrors((prev) => ({ ...prev, event_image: "" }));
                }}
                error={errors.event_image}
              />
              <div className="space-y-4">
                <Field label="Banner Heading" required error={errors.event_banner_heading}>
                  <input
                    type="text"
                    name="event_banner_heading"
                    value={form.event_banner_heading}
                    onChange={handleChange}
                    maxLength={255}
                    placeholder="e.g. Events"
                    className={inputClass(errors.event_banner_heading)}
                  />
                </Field>
                <Field label="Banner Sub Heading">
                  <input
                    type="text"
                    name="event_banner_sub_heading"
                    value={form.event_banner_sub_heading}
                    onChange={handleChange}
                    maxLength={255}
                    placeholder="e.g. Meet us at industry exhibitions"
                    className={inputClass(false)}
                  />
                </Field>
              </div>
            </div>
          </div>

          <div className="mb-4 rounded-lg bg-white p-6 shadow">
            <h2 className="mb-4 text-sm font-semibold uppercase text-brand">
              Event / Page SEO Meta
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Meta Title">
                <textarea name="event_meta_title" value={form.event_meta_title} onChange={handleChange}
                  maxLength={255} rows="3" className={inputClass(false)} />
              </Field>
              <Field label="Meta Keyword (separate with commas)">
                <textarea name="event_meta_keyword" value={form.event_meta_keyword} onChange={handleChange}
                  rows="3" className={inputClass(false)} />
              </Field>
              <Field label="Meta Description">
                <textarea name="event_meta_description" value={form.event_meta_description} onChange={handleChange}
                  rows="3" className={inputClass(false)} />
              </Field>
              <Field label="Meta Schema">
                <textarea name="event_meta_schema" value={form.event_meta_schema} onChange={handleChange}
                  rows="3" className={inputClass(false)} />
              </Field>
              <Field label="Canonical Link">
                <textarea name="event_meta_canonical" value={form.event_meta_canonical} onChange={handleChange}
                  maxLength={255} rows="3" className={inputClass(false)} />
              </Field>
            </div>
          </div>
        {/* end event */}
        
        {/* Buttons */}
        <div className="flex gap-2">
         <button
          type="submit"
          disabled={saving || careerState !== "ready"}
          className="btn-update"
        >
          <Save size={16} />
          {saving ? "Saving..." : isEdit ? "Update" : "Save"}
        </button>
          <Link
            to="/home"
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

export default HomeForm;