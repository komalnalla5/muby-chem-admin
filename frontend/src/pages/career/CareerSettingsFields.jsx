import ImageUpload from "../../components/ImageUpload";
import RichTextEditor from "../../components/RichTextEditor";
import { BANNER_URL } from "../../config";

// error keys for career fields all start with "career_"
export const careerErrorKey = (name) =>
  name.startsWith("career_") ? name : `career_${name}`;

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

function Card({ title, children }) {
  return (
    <div className="mb-4 rounded-lg bg-white p-6 shadow">
      <h2 className="mb-4 text-sm font-semibold uppercase text-brand">{title}</h2>
      {children}
    </div>
  );
}

function CareerSettingsFields({ career, files, existing, errors, onChange, onEditor, onFile }) {
  const err = (name) => errors[careerErrorKey(name)];
  const urlFor = (name) => (existing[name] ? `${BANNER_URL}/${existing[name]}` : "");

  const text = (name, label, placeholder) => (
    <Field label={label} error={err(name)}>
      <input
        type="text"
        name={name}
        value={career[name]}
        onChange={onChange}
        placeholder={placeholder}
        className={inputClass(err(name))}
      />
    </Field>
  );

  const area = (name, label, placeholder, rows = 3) => (
    <Field label={label} error={err(name)}>
      <textarea
        name={name}
        value={career[name]}
        onChange={onChange}
        rows={rows}
        placeholder={placeholder}
        className={inputClass(err(name))}
      />
    </Field>
  );

  return (
    <>
      <Card title="Career / Hero Section">
        <div className="grid items-start gap-5 sm:grid-cols-2">
          <ImageUpload
            label="Hero Image"
            required
            file={files.hero_image}
            existingUrl={urlFor("hero_image")}
            onChange={onFile("hero_image")}
            error={err("hero_image")}
          />
          <div className="space-y-4">
            <Field label="Hero Title" required error={err("hero_title")}>
              <input
                type="text"
                name="hero_title"
                value={career.hero_title}
                onChange={onChange}
                placeholder="e.g. Build Your Career With Us"
                className={inputClass(err("hero_title"))}
              />
            </Field>
            {area("hero_subtitle", "Hero Subtitle", "e.g. Join a team that is shaping global health")}
            {text("hero_img_alt_text", "Hero Image Alt Text", "e.g. career-banner")}
          </div>
        </div>
      </Card>

      <Card title="Career / Content">
        <div className="grid gap-4">
          {text("career_header", "Career Header", "e.g. Why Work With Muby Chem")}
          <Field label="Career Content">
            <div className="rounded bg-white [&_.ql-editor]:min-h-[200px]">
              <RichTextEditor
                value={career.career_content}
                onChange={onEditor}
                placeholder="Write about working at the company..."
              />
            </div>
          </Field>
        </div>
      </Card>

      <Card title="Career / Other Images">
        <div className="grid items-start gap-5 sm:grid-cols-2">
          <div className="space-y-4">
            <ImageUpload
              label="Certified Image"
              file={files.certified_image}
              existingUrl={urlFor("certified_image")}
              onChange={onFile("certified_image")}
              error={err("certified_image")}
            />
            {text("certified_img_alt_text", "Certified Image Alt Text", "e.g. certified-company")}
          </div>
          <div className="space-y-4">
            <ImageUpload
              label="Apply Image"
              file={files.apply_image}
              existingUrl={urlFor("apply_image")}
              onChange={onFile("apply_image")}
              error={err("apply_image")}
            />
            {text("apply_img_alt_text", "Apply Image Alt Text", "e.g. apply-now")}
          </div>
        </div>
      </Card>

      <Card title="Career / Applications">
      <div className="grid gap-4 sm:grid-cols-2">
        {text("receiver_email", "Receiver Email (HR / Admin)", "e.g. hr@company.com")}
        {text("cc_email", "CC Email (separate with commas)", "e.g. hr@mubychem.com, manager@mubychem.com")}
      </div>
    </Card>

      <Card title="Career / Page SEO Meta">
        <div className="grid gap-4 sm:grid-cols-2">
          {area("meta_title", "Meta Title", "e.g. Careers | Mubychem Pvt. Ltd.")}
          {area("meta_keyword", "Meta Keyword (separate with commas)", "e.g. Mubychem careers, chemical jobs India...")}
          {area("meta_description", "Meta Description", "")}
          {area("meta_schema", "Meta Schema", '{ "@context": "https://schema.org", "name": "Careers" }')}
          {area("meta_canonical", "Canonical Link", "e.g. https://www.example.com/career")}
        </div>
      </Card>
    </>
  );
}

export default CareerSettingsFields;