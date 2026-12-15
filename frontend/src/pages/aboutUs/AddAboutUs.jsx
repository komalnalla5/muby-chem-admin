import { useState } from "react";
import { Save, X, ArrowLeft, Plus } from "lucide-react";
import RichTextEditor from "../../components/RichTextEditor";
import ImageUpload from "../../components/ImageUpload";
import IconPicker from "../../components/IconPicker";
import api from "../../services/api";

// Company Add form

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

function AddAboutUs({ onCancel, onSuccess }) {
  const [introImageFile, setIntroImageFile] = useState(null);
  const [heroImageFile, setHeroImageFile] = useState(null);
  const [errors, setErrors] = useState({});
  // about us point section
   const emptyTab = {
      title_name: "",
      image_file: null,
      img_alt: "",
      description: "",
      points: [""],
      point_icon: "check",
      sort_order: 1,
      status: 1,
    };
    const [tabs, setTabs] = useState([]);

    // add a new empty card
    const addTab = () => {
      setTabs([...tabs, { ...emptyTab, sort_order: tabs.length + 1 }]);
    };

    // remove the card at this position
    const removeTab = (index) => {
      setTabs(tabs.filter((_, i) => i !== index));
       setErrors({});
    };

    // change one field of one card
    const updateTab = (index, field, value) => {
      setTabs(tabs.map((t, i) => (i === index ? { ...t, [field]: value } : t)));
      setErrors((prev) => ({ ...prev, [`tab_${index}_${field}`]: "" }));
    };

    // points inside a card
    const addPoint = (index) => {
      updateTab(index, "points", [...tabs[index].points, ""]);
    };

    const removePoint = (index, pIndex) => {
      updateTab(index, "points", tabs[index].points.filter((_, i) => i !== pIndex));
    };

    const updatePoint = (index, pIndex, value) => {
      updateTab(
        index,
        "points",
        tabs[index].points.map((p, i) => (i === pIndex ? value : p))
      );
    };
    // end

      const [form, setForm] = useState({
        hero_title: "",
        hero_image: "",
        hero_img_alt_text: "",
        why_choose_title: "",
        intro_content: "",
        video_url: "",
        global_reach_text: "",
        global_reach_image: "",
        global_reach_img_alt_text: "",
        status: 1,
        meta_title: "",
        meta_keyword: "",
        meta_description: "",
        meta_schema: "",
        meta_canonical: "",
      });

      const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        setErrors({ ...errors, [e.target.name]: "" });
      };

    // validation
    const isEmptyHtml = (html) => !html || html.replace(/<[^>]*>/g, "").trim() === "";

    const validate = () => {
      const e = {};
      if (!heroImageFile) e.hero_image = "Banner image is required";
      if (!form.hero_title.trim()) e.hero_title = "Banner title is required";
      if (isEmptyHtml(form.intro_content)) e.intro_content = "Intro content is required";
      if (!form.video_url.trim()) e.video_url = "Video URL is required";
      if (!introImageFile) e.global_image = "Global image is required";
      tabs.forEach((t, i) => {
        if (!t.image_file) e[`tab_${i}_image_file`] = "Tab image is required";
        if (!t.title_name.trim()) e[`tab_${i}_title_name`] = "Title name is required";
        if (!t.description.trim()) e[`tab_${i}_description`] = "Description is required";
      });

      return e;
    };
  // end

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    try {
      const data = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        data.append(key, value ?? "");
      });
      data.append("hero_image", heroImageFile);
      data.append("global_reach_image", introImageFile);
      await api.post("/about-us", data);
      if (tabs.length > 0) {
        const tabData = new FormData();
        const tabsText = tabs.map(({ image_file, ...rest }) => ({
          ...rest,
          sort_order: Number(rest.sort_order),
          status: Number(rest.status),
        }));
        tabData.append("tabs", JSON.stringify(tabsText));
        tabs.forEach((t) => tabData.append("tab_images", t.image_file));
        await api.post("/about-us/tabs", tabData);
      }
      onSuccess();
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || "Failed to save");
    }
  };

  const card = "mb-4 rounded-lg bg-white p-6 shadow";
  const heading = "mb-4 text-sm font-semibold uppercase text-brand";

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-brand">Add About Us</h1>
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
        <h2 className={heading}>Hero Section</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <ImageUpload
              label="Banner Image "
              required
              file={heroImageFile}
              onChange={(file) => {
                setHeroImageFile(file);
                setErrors({ ...errors, hero_image: "" });
              }}
              error={errors.hero_image}
            />
          </div>
          <div className="space-y-4">
            <Field label="Banner Title" required>
              <input
                name="hero_title"
                placeholder="e.g. Muby Chem – Trusted Since 1976"
                value={form.hero_title}
                onChange={handleChange}
                className={inputClass(errors.hero_title)}
              />
            </Field>
            <Field label="Banner Image Alt Text">
              <input
                name="hero_img_alt_text"
                value={form.hero_img_alt_text}
                placeholder="e.g. banner-img"
                onChange={handleChange}
                className={inputClass(false)}
              />
            </Field>
            <Field label="Why Choose Title">
              <input
                name="why_choose_title"
                placeholder="e.g. Why Choose Muby Chem ?"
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
                onChange={(html) => setForm({ ...form, intro_content: html })}
                placeholder="Muby Chem Pvt. Ltd. was established in 1976 and has grown into..."
              />
            </Field>
            <Field label="Video URL" required error={errors.video_url}>
              <input
                name="video_url"
                value={form.video_url}
                onChange={handleChange}
                className={inputClass(false)}
                placeholder="https://youtu.be/buwI_49ZTp0?si=RrwJBha3ydcCSDnd"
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
            {/* this is global_reach_image */}
            <ImageUpload
              label="Global Image"
              required
              file={introImageFile}
             onChange={(file) => {
                setIntroImageFile(file);
                setErrors({ ...errors, global_image: "" });
              }}
              error={errors.global_image}
            />
            <Field label="Global Image Alt Text">
              <input
                name="global_reach_img_alt_text"
                value={form.global_reach_img_alt_text}
                onChange={handleChange}
                placeholder="e.g. muby-chem-factory"
                className={inputClass(false)}
              />
            </Field>
            <Field label="Global Reach Text">
              <input name="global_reach_text" value={form.global_reach_text} onChange={handleChange} className={inputClass(false)} placeholder="Supplying to 60+ countries worldwide" />
            </Field>
          </div>
        </div>
      </div>       
      <div className={card}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase text-brand">
            About Us Tabs
          </h2>
          <button
            type="button"
            onClick={addTab}
            className="flex items-center gap-1 rounded bg-brand px-3 py-2 text-sm text-white hover:bg-brand-dark"
          >
            <Plus size={16} />
            Add Tab
          </button>
        </div>
        {tabs.length === 0 && (
          <p className="text-sm text-gray-500">
            No tabs added. Click "Add Tab" to add Our Mission, Our Vision, etc.
          </p>
        )}

        <div className="space-y-4">
          {tabs.map((tab, index) => (
            <div key={index} className="relative rounded border border-gray-200 p-4">
              <button
                type="button"
                onClick={() => removeTab(index)}
                className="absolute right-3 top-3 text-gray-500 hover:text-red-600"
              >
              <X size={20} />
              </button>
              <p className="mb-3 text-sm font-semibold text-gray-700">Tab {index + 1}</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-4">
                  <ImageUpload
                    label="Tab Image"
                    file={tab.image_file}
                    required
                    onChange={(file) => updateTab(index, "image_file", file)}
                     error={errors[`tab_${index}_image_file`]}
                  />
                  <Field label="Image Alt Text">
                    <input
                      value={tab.img_alt}
                      onChange={(e) => updateTab(index, "img_alt", e.target.value)}
                      placeholder="e.g. our-mission"
                      className={inputClass(false)}
                    />
                  </Field>
                </div>
                {/* RIGHT */}
                <div className="space-y-4">
                  <Field label="Title Name" required error={errors[`tab_${index}_title_name`]}>
                    <input
                      value={tab.title_name}
                      onChange={(e) => updateTab(index, "title_name", e.target.value)}
                      placeholder="e.g. Our Mission"
                      className={inputClass(false)}
                    />
                  </Field>
                  <Field label="Description" required error={errors[`tab_${index}_description`]}>
                    <textarea
                      value={tab.description}
                      onChange={(e) => updateTab(index, "description", e.target.value)}
                      rows="4"
                      className={inputClass(false)}
                      placeholder="e.g. Our vision is to contribute to a healthier ..."
                    />
                  </Field>
                  <div className="grid grid-cols-2 gap-4">
                    <Field label="Sort Order">
                      <input
                        type="number"
                        value={tab.sort_order}
                        onChange={(e) => updateTab(index, "sort_order", e.target.value)}
                        className={inputClass(false)}
                      />
                    </Field>
                    <Field label="Status">
                      <select
                        value={tab.status}
                        onChange={(e) => updateTab(index, "status", e.target.value)}
                        className="w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand"
                      >
                        <option value={1}>Active</option>
                        <option value={0}>Inactive</option>
                      </select>
                    </Field>
                  </div>
                </div>
                {/* NEW ROW: POINTS (full width) */}
                <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-medium text-gray-700">Points</label>
                <div className="space-y-2">
                  {tab.points.map((point, pIndex) => (
                    <div key={pIndex} className="flex items-start gap-2">
                      {/* icon picker */}
                      <div className="w-60 shrink-0">
                        <IconPicker
                          value={tab.point_icon}
                          onChange={(name) => updateTab(index, "point_icon", name)}
                        />
                      </div>
                      {/* point text */}
                      <input
                        value={point}
                        onChange={(e) => updatePoint(index, pIndex, e.target.value)}
                        placeholder="e.g. Customer Delight: ..."
                        className={inputClass(false)}
                      />
                      {/* remove */}
                      {/* <button
                        type="button"
                        onClick={() => removePoint(index, pIndex)}
                        className="px-1 py-2 text-gray-500 hover:text-red-600"
                      >
                        <X size={18} />
                      </button> */}
                      <button
                      type="button"
                       onClick={() => addPoint(index)}
                      className="btn btn-primary btn-icon"
                      title="Add point"
                    >
                      <Plus size={18} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removePoint(index, pIndex)}
                      className="btn btn-delete btn-icon"
                      title="Remove point"
                    >
                      <X size={18} />
                    </button>
                    </div>
                  ))}
                  {/* <button
                    type="button"
                    onClick={() => addPoint(index)}
                    className="btn.btn-primary"
                    
                  >
                     Add Point
                  </button> */}
                </div>
              </div>
              </div>
            </div>
          ))}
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
          className="flex items-center gap-2 rounded bg-brand px-4 py-2 text-sm text-white hover:bg-brand-dark"
        >
          <Save size={16} />
          Save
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

export default AddAboutUs;